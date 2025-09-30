@echo off
echo Starting PDF Generator API Server...
echo.
echo Installing required packages...
pip install -r requirements.txt
echo.
echo Starting Flask server on http://127.0.0.1:5000
echo Press Ctrl+C to stop the server
echo.
python api_server.py