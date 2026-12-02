"""Serve this exact workbench folder on a free local port."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from functools import partial
import webbrowser


class WorkbenchHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


def make_server(root):
    # Let the OS choose an unused port. Never reopen an older workbench server.
    return ThreadingHTTPServer(
        ('127.0.0.1', 0), partial(WorkbenchHandler, directory=str(root))
    )


def main():
    root = Path(__file__).resolve().parent.parent
    server = make_server(root)
    url = f'http://127.0.0.1:{server.server_port}/'
    print('UV Flash workbench folder:', root, flush=True)
    print('Opening this copy:', url, flush=True)
    print('Keep this window open. Press Ctrl+C to stop the preview.', flush=True)
    try:
        webbrowser.open(url)
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == '__main__':
    main()
