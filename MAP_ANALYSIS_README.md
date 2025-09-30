# LifeTrax Map Region Health Analysis & PDF Generation

## New Features Added

### 1. Interactive Regional Health Analysis
- **Hover over districts** on the map to see region information
- **Click on regions** to select them for detailed analysis
- **Analyze button** in region popups triggers ML-powered health analysis

### 2. Health Analysis Dashboard
When you analyze a region, you'll see:
- **Population statistics** (total checked, priority level)
- **Medical camp requirements** based on severity
- **Symptom clusters** with detailed breakdown
- **Critical patient identification**
- **ML-generated recommendations**

### 3. PDF Report Generation
- **Generate PDF** button creates comprehensive health reports
- Reports include all analysis data, recommendations, and QR codes
- Professional formatting suitable for health authorities

## How to Use

### Step 1: Start the PDF Generator API
1. Open terminal/command prompt
2. Navigate to the `pdf generator` folder
3. Run: `start_api.bat` (Windows) or `python api_server.py`
4. The API server will start on http://127.0.0.1:5000

### Step 2: Use the Interactive Map
1. Go to the Hotspots page in LifeTrax
2. Switch to "Map View" 
3. **Hover** over any district to see basic information
4. **Click** on a district to select it
5. **Click "Analyze Region Health"** in the popup to start analysis

### Step 3: Review Analysis Results
- View the analysis panel that appears below the map
- Check priority levels, medical camp requirements, and critical patients
- Review symptom clusters and ML recommendations

### Step 4: Generate PDF Report
- Click **"Generate PDF Report"** to create a downloadable PDF
- The PDF includes all analysis data in a professional format
- Share with health authorities or medical teams

## Technical Details

### API Endpoints
- `POST /api/analyze-region` - Analyzes regional health data
- `POST /api/generate-pdf` - Generates PDF reports
- `GET /health` - Health check endpoint

### Data Flow
1. **Frontend** sends region data to `/api/analyze-region`
2. **ML Model** (simulated) processes health patterns
3. **Analysis results** returned with recommendations
4. **PDF Generator** creates professional reports via `/api/generate-pdf`

### Features Implemented
✅ District hover information  
✅ Region selection and analysis  
✅ ML-powered health analysis (mock implementation)  
✅ Symptom cluster detection  
✅ Medical camp recommendations  
✅ Critical patient identification  
✅ PDF report generation  
✅ Professional report formatting  

## Mock ML Analysis
Currently uses simulated ML analysis that:
- Processes hotspot data for severity assessment
- Identifies symptom clusters
- Recommends medical camps for high-risk areas
- Detects critical patients requiring immediate attention
- Generates actionable health insights

Replace the mock analysis in `api_server.py` with your actual ML model integration.

## Dependencies
- **Frontend**: React, React Leaflet, Leaflet, Lucide React
- **Backend**: Flask, Flask-CORS, FPDF2, QRCode, Pillow

## File Structure
```
pdf generator/
├── api_server.py          # Flask API server
├── app.py                 # Original PDF generator
├── requirements.txt       # Python dependencies
├── start_api.bat         # Windows startup script
├── individual_data.json  # Sample individual data
└── regional_data.json    # Sample regional data

src/components/
└── HotspotsMap.jsx       # Enhanced map component with analysis
```