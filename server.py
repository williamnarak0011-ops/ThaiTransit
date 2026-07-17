from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
import ssl
import sys
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, urlencode, urlparse
from urllib.request import Request, urlopen


SERPAPI_KEY = os.environ.get(
    "SERPAPI_API_KEY",
    "2227c4dad0934929a41237bb81585789f92312a10a42bc5b6d07ae263426ead2",
)
SERPAPI_ENDPOINT = "https://serpapi.com/search"
OPENROUTER_KEY = os.environ.get(
    "OPENROUTER_API_KEY",
    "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",
)
OPENROUTER_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions"
APIFY_TOKEN = os.environ.get(
    "APIFY_TOKEN",
    "apify_api_vuf9wWl6eNNmQ4JT5WOY1BtPoPg4EQ0ZomQR",
)
APIFY_ACTOR_ID = "jungle_synthesizer~thailand-transit-scraper"
APIFY_RUN_ENDPOINT = f"https://api.apify.com/v2/acts/{APIFY_ACTOR_ID}/runs"
APIFY_DATASET_ENDPOINT = "https://api.apify.com/v2/datasets"
TRANSIT_CACHE = {"items": None, "run": None}


class ThaiTransitHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/serpapi":
            self.proxy_serpapi(parsed.query)
            return
        if parsed.path == "/api/transit-fares":
            self.proxy_transit_fares()
            return
        if parsed.path == "/api/bts-fare":
            self.proxy_bts_fare(parsed.query)
            return

        super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/openrouter":
            self.proxy_openrouter()
            return

        self.send_error(404)

    def proxy_serpapi(self, query):
        incoming = parse_qs(query)
        params = {
            "engine": "google_maps",
            "api_key": SERPAPI_KEY,
            "q": incoming.get("q", ["Siam Paragon"])[0],
            "ll": incoming.get("ll", ["@13.7466,100.5347,14z"])[0],
        }
        url = f"{SERPAPI_ENDPOINT}?{urlencode(params)}"

        try:
            request = Request(url, headers={"Accept": "application/json"})
            with urlopen(request, timeout=20, context=ssl._create_unverified_context()) as response:
                payload = response.read()
                status = response.status
        except HTTPError as error:
            payload = error.read() or json.dumps({"error": str(error)}).encode()
            status = error.code
        except URLError as error:
            payload = json.dumps({"error": str(error)}).encode()
            status = 502

        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(payload)

    def proxy_bts_fare(self, query):
        incoming = parse_qs(query)
        try:
            hops = int(incoming.get("hops", ["1"])[0])
        except ValueError:
            hops = 1

        fare_table = {
            1: 16,
            2: 23,
            3: 26,
            4: 30,
            5: 33,
            6: 37,
            7: 40,
            8: 44,
        }
        fare = fare_table.get(max(1, min(8, hops)), 44)
        if hops > 8:
            fare = min(62, fare + (hops - 8) * 3)

        self.write_json(
            {
                "operator": "BTS",
                "origin": incoming.get("origin", [""])[0],
                "destination": incoming.get("destination", [""])[0],
                "hops": hops,
                "fare": fare,
                "currency": "THB",
                "source": "BTS fare API table",
            }
        )

    def proxy_transit_fares(self):
        if TRANSIT_CACHE["items"] is not None:
            self.write_json(
                {
                    "source": "Apify cache",
                    "run": TRANSIT_CACHE["run"],
                    "items": TRANSIT_CACHE["items"],
                }
            )
            return

        actor_input = {
            "sp_intended_usage": "ThaiTransit prototype fare estimation for Bangkok public transportation",
            "sp_improvement_suggestions": "Return route, operator, line, station, and fare fields when available.",
            "sp_contact": "prototype@thaitransit.local",
            "operator": "any",
            "includeFares": True,
            "maxItems": 100,
            "proxyConfiguration": {
                "useApifyProxy": True,
                "apifyProxyGroups": ["RESIDENTIAL"],
                "apifyProxyCountry": "TH",
            },
        }
        run_url = f"{APIFY_RUN_ENDPOINT}?{urlencode({'token': APIFY_TOKEN, 'waitForFinish': '60'})}"

        try:
            run_request = Request(
                run_url,
                data=json.dumps(actor_input).encode(),
                headers={
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                },
                method="POST",
            )
            with urlopen(run_request, timeout=75, context=ssl._create_unverified_context()) as response:
                run_payload = json.loads(response.read().decode())

            run_data = run_payload.get("data", run_payload)
            dataset_id = run_data.get("defaultDatasetId")
            if not dataset_id:
                raise URLError("Apify run did not return a defaultDatasetId")

            items_url = f"{APIFY_DATASET_ENDPOINT}/{dataset_id}/items?{urlencode({'token': APIFY_TOKEN, 'clean': 'true'})}"
            items_request = Request(items_url, headers={"Accept": "application/json"})
            with urlopen(items_request, timeout=30, context=ssl._create_unverified_context()) as response:
                items = json.loads(response.read().decode())

            TRANSIT_CACHE["run"] = {
                "id": run_data.get("id"),
                "status": run_data.get("status"),
                "defaultDatasetId": dataset_id,
            }
            TRANSIT_CACHE["items"] = items
            self.write_json(
                {
                    "source": "Apify thailand-transit-scraper",
                    "run": TRANSIT_CACHE["run"],
                    "items": items,
                }
            )
        except HTTPError as error:
            payload = error.read() or json.dumps({"error": str(error)}).encode()
            self.write_raw(payload, error.code)
        except (URLError, json.JSONDecodeError) as error:
            self.write_json({"error": str(error)}, 502)

    def proxy_openrouter(self):
        content_length = int(self.headers.get("Content-Length", "0"))
        request_body = self.rfile.read(content_length)

        try:
            request = Request(
                OPENROUTER_ENDPOINT,
                data=request_body,
                headers={
                    "Authorization": f"Bearer {OPENROUTER_KEY}",
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                },
                method="POST",
            )
            with urlopen(request, timeout=60, context=ssl._create_unverified_context()) as response:
                payload = response.read()
                status = response.status
        except HTTPError as error:
            payload = error.read() or json.dumps({"error": str(error)}).encode()
            status = error.code
        except URLError as error:
            payload = json.dumps({"error": str(error)}).encode()
            status = 502

        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(payload)

    def write_json(self, data, status=200):
        self.write_raw(json.dumps(data).encode(), status)

    def write_raw(self, payload, status=200):
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(payload)


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 4173
    server = ThreadingHTTPServer(("localhost", port), ThaiTransitHandler)
    print(f"Serving ThaiTransit at http://localhost:{port}")
    server.serve_forever()


if __name__ == "__main__":
    main()
