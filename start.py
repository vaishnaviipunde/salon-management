"""Serve generic multi-client Salon Demo on port 8082."""
import functools
import http.server
import pathlib
import socketserver

ROOT = pathlib.Path(__file__).resolve().parent
PORT = 8082


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()


handler = functools.partial(QuietHandler, directory=str(ROOT))
socketserver.TCPServer.allow_reuse_address = True

print("\nSalon Booking & Management Demo is running!")
print(f"  Customer Website  : http://localhost:{PORT}/index.html")
print(f"  Custom Brand Demo : http://localhost:{PORT}/index.html?brand=Your+Salon+Name")
print(f"  Staff Admin Portal: http://localhost:{PORT}/admin.html  (PIN: 1111)")
print("  Press Ctrl+C to stop.\n")

with socketserver.TCPServer(("", PORT), handler) as httpd:
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
