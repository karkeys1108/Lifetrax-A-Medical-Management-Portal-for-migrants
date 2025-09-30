from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import json
import tempfile
import os
from app import create_regional_pdf, identify_json_type
import uuid

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend requests

@app.route('/api/analyze-region', methods=['POST'])
def analyze_region():
    """
    Endpoint to analyze regional health data using ML model
    """
    try:
        data = request.get_json()
        region_id = data.get('regionId')
        region_name = data.get('regionName')
        hotspots = data.get('hotspots', [])
        
        # Simulate ML analysis processing
        # In a real implementation, this would call your ML model
        
        total_cases = sum(h.get('cases', 0) for h in hotspots)
        total_affected = sum(h.get('affectedPopulation', 0) for h in hotspots)
        
        # Generate analysis result
        analysis_result = {
            "region": {
                "state": "Kerala",
                "district": region_name,
                "totalPopulation": total_affected + 500 + (hash(region_name) % 1000),
                "totalChecked": total_affected + int(total_cases * 1.2)
            },
            "symptomClusters": [],
            "mlAnalysisNotes": f"ML analysis completed for {region_name}. Recommendations generated based on current health patterns.",
            "recommendations": {
                "needsCamp": False,
                "criticalLevel": False,
                "priority": "MEDIUM"
            }
        }
        
        # Process hotspots into symptom clusters
        for i, hotspot in enumerate(hotspots):
            severity = hotspot.get('severity', 'medium')
            cases = hotspot.get('cases', 0)
            
            cluster = {
                "clusterId": f"C{i + 1}",
                "symptoms": [hotspot.get('primarySymptom', 'Unknown'), "Fever"],
                "peopleCount": cases,
                "reason": hotspot.get('description', 'Health concern detected'),
                "severity": severity,
                "location": hotspot.get('location', region_name),
                "needsCamp": severity == 'high' or cases > 50,
                "criticalPatients": int(cases * 0.3) if severity == 'critical' else 0,
                "affectedWorkers": [
                    {
                        "healthId": f"WKR-{1000 + i * 100 + j}",
                        "name": f"Patient {j + 1}",
                        "age": 20 + (hash(f"{region_name}{i}{j}") % 40),
                        "localAddress": hotspot.get('location', region_name),
                        "symptoms": [hotspot.get('primarySymptom', 'Unknown')]
                    }
                    for j in range(min(cases, 3))
                ]
            }
            analysis_result["symptomClusters"].append(cluster)
        
        # Update recommendations based on clusters
        has_high_severity = any(c['severity'] in ['high', 'critical'] for c in analysis_result["symptomClusters"])
        has_critical = any(c['severity'] == 'critical' for c in analysis_result["symptomClusters"])
        needs_camp = any(c['needsCamp'] for c in analysis_result["symptomClusters"])
        
        analysis_result["recommendations"]["needsCamp"] = needs_camp
        analysis_result["recommendations"]["criticalLevel"] = has_critical
        analysis_result["recommendations"]["priority"] = "HIGH" if has_high_severity else "MEDIUM"
        
        # Update ML notes
        priority_text = "High priority medical intervention required." if has_high_severity else "Standard monitoring recommended."
        camp_text = f" Medical camps {'required' if needs_camp else 'not immediately needed'}."
        analysis_result["mlAnalysisNotes"] = f"ML analysis for {region_name}: {priority_text}{camp_text} Total cases: {total_cases}, affected: {total_affected}."
        
        return jsonify(analysis_result)
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/generate-pdf', methods=['POST'])
def generate_pdf():
    """
    Endpoint to generate PDF report from regional analysis data
    """
    try:
        data = request.get_json()
        
        # Validate data format
        if identify_json_type(data) != "regional":
            return jsonify({"error": "Invalid data format for regional report"}), 400
        
        # Create temporary file for PDF generation
        temp_dir = tempfile.mkdtemp()
        pdf_filename = f"{data['region']['district']}_report_{uuid.uuid4().hex[:8]}.pdf"
        pdf_path = os.path.join(temp_dir, pdf_filename)
        
        # Save data to temporary JSON file
        temp_json_path = os.path.join(temp_dir, 'temp_regional_data.json')
        with open(temp_json_path, 'w') as f:
            json.dump(data, f, indent=2)
        
        # Generate PDF using existing function
        original_cwd = os.getcwd()
        os.chdir(temp_dir)
        
        try:
            # Create a modified version of create_regional_pdf that saves to specific location
            from fpdf import FPDF
            import qrcode
            
            pdf = FPDF()
            pdf.add_page()
            
            # Header
            district_name = data.get('region', {}).get('district', 'N/A')
            pdf.set_font("Arial", style='B', size=18)
            pdf.cell(0, 10, f"Regional Health Report - {district_name}", ln=True, align='C')
            pdf.set_font("Arial", size=12)
            pdf.cell(0, 5, "Public Health Surveillance Report", ln=True, align='C')
            pdf.ln(5)
            pdf.line(10, pdf.get_y(), 200, pdf.get_y())
            pdf.ln(5)

            # Region Information
            pdf.set_font("Arial", style='B', size=14)
            pdf.cell(0, 10, "Region Information", ln=True)
            pdf.set_font("Arial", size=12)
            region_info = data.get('region', {})
            
            label_x = 10
            value_x = 90
            
            pdf.set_x(label_x)
            pdf.cell(0, 7, "State:")
            pdf.set_x(value_x)
            pdf.cell(0, 7, f"{region_info.get('state', 'N/A')}", ln=True)
            
            pdf.set_x(label_x)
            pdf.cell(0, 7, "District:")
            pdf.set_x(value_x)
            pdf.cell(0, 7, f"{region_info.get('district', 'N/A')}", ln=True)
            
            pdf.set_x(label_x)
            pdf.cell(0, 7, "Total Population:")
            pdf.set_x(value_x)
            pdf.cell(0, 7, str(region_info.get('totalPopulation', 'N/A')), ln=True)
            
            pdf.set_x(label_x)
            pdf.cell(0, 7, "Total Checked:")
            pdf.set_x(value_x)
            pdf.cell(0, 7, str(region_info.get('totalChecked', 'N/A')), ln=True)
            pdf.ln(5)
            
            pdf.line(10, pdf.get_y(), 200, pdf.get_y())
            pdf.ln(5)

            # Recommendations Section
            pdf.set_font("Arial", style='B', size=14)
            pdf.cell(0, 10, "Health Analysis Summary", ln=True)
            pdf.set_font("Arial", size=12)
            
            recommendations = data.get('recommendations', {})
            pdf.set_x(label_x)
            pdf.cell(0, 7, "Priority Level:")
            pdf.set_x(value_x)
            pdf.cell(0, 7, recommendations.get('priority', 'N/A'), ln=True)
            
            pdf.set_x(label_x)
            pdf.cell(0, 7, "Medical Camp Required:")
            pdf.set_x(value_x)
            pdf.cell(0, 7, "YES" if recommendations.get('needsCamp') else "NO", ln=True)
            
            pdf.set_x(label_x)
            pdf.cell(0, 7, "Critical Patients Present:")
            pdf.set_x(value_x)
            pdf.cell(0, 7, "YES" if recommendations.get('criticalLevel') else "NO", ln=True)
            pdf.ln(5)

            # Symptom Clusters
            pdf.line(10, pdf.get_y(), 200, pdf.get_y())
            pdf.ln(5)
            pdf.set_font("Arial", style='B', size=14)
            pdf.cell(0, 10, "Symptom Clusters", ln=True)
            pdf.ln(2)

            clusters = data.get('symptomClusters', [])
            
            if not clusters:
                pdf.set_font("Arial", size=12)
                pdf.cell(0, 10, "No symptom clusters identified.", ln=True)
            
            for cluster in clusters:
                pdf.set_font("Arial", style='B', size=12)
                pdf.cell(0, 7, f"Cluster ID: {cluster.get('clusterId', 'N/A')}", ln=True)
                pdf.set_font("Arial", size=12)
                pdf.cell(0, 7, f"Location: {cluster.get('location', 'N/A')}", ln=True)
                pdf.cell(0, 7, f"Symptoms: {', '.join(cluster.get('symptoms', ['N/A']))}", ln=True)
                pdf.cell(0, 7, f"Affected Count: {cluster.get('peopleCount', 'N/A')}", ln=True)
                pdf.cell(0, 7, f"Severity: {cluster.get('severity', 'N/A')}", ln=True)
                pdf.cell(0, 7, f"Needs Medical Camp: {'YES' if cluster.get('needsCamp') else 'NO'}", ln=True)
                if cluster.get('criticalPatients', 0) > 0:
                    pdf.cell(0, 7, f"Critical Patients: {cluster.get('criticalPatients')}", ln=True)
                pdf.multi_cell(0, 7, f"Reason: {cluster.get('reason', 'N/A')}")
                pdf.ln(3)
                pdf.line(10, pdf.get_y(), 200, pdf.get_y())
                pdf.ln(5)

            # ML Analysis Notes
            pdf.set_font("Arial", style='B', size=14)
            pdf.cell(0, 10, "ML Analysis Notes", ln=True)
            pdf.set_font("Arial", size=12)
            pdf.multi_cell(0, 7, data.get('mlAnalysisNotes', 'N/A'))

            # Save PDF
            pdf.output(pdf_path)
            
        finally:
            os.chdir(original_cwd)
        
        # Send the PDF file
        return send_file(
            pdf_path,
            as_attachment=True,
            download_name=pdf_filename,
            mimetype='application/pdf'
        )
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({"status": "healthy", "service": "pdf-generator-api"})

if __name__ == '__main__':
    print("Starting PDF Generator API Server...")
    print("Available endpoints:")
    print("  POST /api/analyze-region - Analyze regional health data")
    print("  POST /api/generate-pdf - Generate PDF report")
    print("  GET /health - Health check")
    
    app.run(debug=True, host='127.0.0.1', port=5000)