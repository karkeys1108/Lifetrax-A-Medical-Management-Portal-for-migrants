from fpdf import FPDF
import json
import qrcode
import os
import sys

def identify_json_type(json_data):
    """Identifies if the JSON data is for an individual or a region."""
    if "healthId" in json_data:
        return "individual"
    elif "region" in json_data:
        return "regional"
    else:
        return "unknown"

def create_individual_pdf(data):
    """Generates a professional-looking PDF for an individual health record."""
    pdf = FPDF()
    pdf.add_page()
    
    # --- Header with Health ID ---
    pdf.set_font("Arial", style='B', size=18)
    pdf.cell(0, 10, f"Health ID: {data.get('healthId', 'N/A')}", ln=True, align='C')
    pdf.set_font("Arial", size=12)
    pdf.cell(0, 5, "Official Health Record", ln=True, align='C')
    pdf.ln(5)
    pdf.line(10, pdf.get_y(), 200, pdf.get_y())
    pdf.ln(5)

    # --- Personal Information Section ---
    pdf.set_font("Arial", style='B', size=14)
    pdf.cell(0, 10, "Personal Information", ln=True)
    pdf.set_font("Arial", size=12)
    
    # Using manual alignment with set_x for perfect columns
    label_x = 10
    value_x = 90
    
    pdf.set_x(label_x)
    pdf.cell(0, 7, "Name:")
    pdf.set_x(value_x)
    pdf.cell(0, 7, data.get('name', 'N/A'), ln=True)
    
    pdf.set_x(label_x)
    pdf.cell(0, 7, "Age / Gender:")
    pdf.set_x(value_x)
    pdf.cell(0, 7, f"{data.get('age', 'N/A')} / {data.get('gender', 'N/A')}", ln=True)
    
    pdf.set_x(label_x)
    pdf.cell(0, 7, "Address:")
    pdf.set_x(value_x)
    pdf.multi_cell(0, 7, data.get('localAddress', 'N/A'))
    
    pdf.set_x(label_x)
    pdf.cell(0, 7, "District / State:")
    pdf.set_x(value_x)
    pdf.cell(0, 7, f"{data.get('district', 'N/A')} / {data.get('state', 'N/A')}", ln=True)
    
    pdf.set_x(label_x)
    pdf.cell(0, 7, "Registered Schemes:")
    pdf.set_x(value_x)
    pdf.cell(0, 7, ', '.join(data.get('registeredSchemes', ['N/A'])), ln=True)
    pdf.ln(5)
    pdf.line(10, pdf.get_y(), 200, pdf.get_y())
    pdf.ln(5)

    # --- Symptom History Section (with Table) ---
    pdf.set_font("Arial", style='B', size=14)
    pdf.cell(0, 10, "Symptom History", ln=True)
    pdf.set_font("Arial", style='B', size=10)
    pdf.set_fill_color(220, 220, 220)
    pdf.cell(30, 7, "Date", 1, 0, 'C', 1)
    pdf.cell(40, 7, "Symptom", 1, 0, 'C', 1)
    pdf.cell(40, 7, "Severity", 1, 0, 'C', 1)
    pdf.cell(0, 7, "Notes", 1, 1, 'C', 1)
    pdf.set_font("Arial", size=10)
    pdf.set_fill_color(255, 255, 255)
    if data.get('symptoms'):
        for symptom in data['symptoms']:
            pdf.cell(30, 7, symptom.get('date', 'N/A'), 1, 0)
            pdf.cell(40, 7, symptom.get('symptom', 'N/A'), 1, 0)
            pdf.cell(40, 7, symptom.get('severity', 'N/A'), 1, 0)
            pdf.cell(0, 7, symptom.get('notes', 'N/A'), 1, 1)
    else:
        pdf.cell(0, 7, "No symptom history recorded.", 1, 1, 'C')
    pdf.ln(5)

    # --- Vaccination and Doctor Notes Section ---
    pdf.line(10, pdf.get_y(), 200, pdf.get_y())
    pdf.ln(5)
    pdf.set_font("Arial", style='B', size=14)
    pdf.cell(0, 10, "Vaccination Status", ln=True)
    pdf.set_font("Arial", size=12)
    if data.get('vaccinationStatus'):
        for vaccine, status in data['vaccinationStatus'].items():
            pdf.set_x(label_x)
            pdf.cell(0, 7, f"{vaccine}:")
            pdf.set_x(value_x)
            pdf.cell(0, 7, status, ln=True)
    else:
        pdf.cell(0, 7, "No vaccination data.", ln=True)
    pdf.ln(5)

    pdf.line(10, pdf.get_y(), 200, pdf.get_y())
    pdf.ln(5)
    pdf.set_font("Arial", style='B', size=14)
    pdf.cell(0, 10, "Doctor's Notes", ln=True)
    pdf.set_font("Arial", size=12)
    pdf.multi_cell(0, 7, data.get('doctorNotes', 'N/A'))
    
    # Save the PDF file
    output_filename = f"{data.get('healthId', 'unknown')}_health_record.pdf"
    pdf.output(output_filename)
    print(f"Individual health record PDF created successfully: {output_filename}")


def generate_qr_code(data_to_encode, filename):
    """Generates and saves a QR code image."""
    img = qrcode.make(data_to_encode)
    img.save(filename)


def create_regional_pdf(data):
    """Generates a professional PDF for a regional health report with QR codes."""
    pdf = FPDF()
    pdf.add_page()
    
    # --- Header with District Name ---
    district_name = data.get('region', {}).get('district', 'N/A')
    pdf.set_font("Arial", style='B', size=18)
    pdf.cell(0, 10, f"Regional Health Report - {district_name}", ln=True, align='C')
    pdf.set_font("Arial", size=12)
    pdf.cell(0, 5, "Public Health Surveillance Report", ln=True, align='C')
    pdf.ln(5)
    pdf.line(10, pdf.get_y(), 200, pdf.get_y())
    pdf.ln(5)

    # --- Region Information Section ---
    pdf.set_font("Arial", style='B', size=14)
    pdf.cell(0, 10, "Region Information", ln=True)
    pdf.set_font("Arial", size=12)
    region_info = data.get('region', {})
    
    # Manual alignment for regional report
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

    # --- Symptom Clusters Section ---
    pdf.set_font("Arial", style='B', size=14)
    pdf.cell(0, 10, "Symptom Clusters", ln=True)
    pdf.ln(2)

    clusters = data.get('symptomClusters', [])
    qr_codes_to_delete = []

    if not clusters:
        pdf.set_font("Arial", size=12)
        pdf.cell(0, 10, "No symptom clusters identified.", ln=True)
    
    for cluster in clusters:
        pdf.set_font("Arial", style='B', size=12)
        pdf.cell(0, 7, f"Cluster ID: {cluster.get('clusterId', 'N/A')}", ln=True)
        pdf.set_font("Arial", size=12)
        pdf.cell(0, 7, f"Symptoms: {', '.join(cluster.get('symptoms', ['N/A']))}", ln=True)
        pdf.cell(0, 7, f"Affected Workers: {cluster.get('peopleCount', 'N/A')}", ln=True)
        pdf.multi_cell(0, 7, f"Reason: {cluster.get('reason', 'N/A')}")
        
        # Details of Affected Workers
        pdf.ln(2)
        pdf.set_font("Arial", style='I', size=11)
        pdf.cell(0, 7, "Details of Affected Workers:", ln=True)
        pdf.set_font("Arial", size=11)
        
        workers = cluster.get('affectedWorkers', [])
        for worker in workers:
            worker_id = worker.get('healthId', 'N/A')
            qr_filename = f"qr_{worker_id}.png"
            
            # Data to encode in QR code (Human-readable string)
            qr_data = f"Health ID: {worker.get('healthId', 'N/A')}, Name: {worker.get('name', 'N/A')}, Age: {worker.get('age', 'N/A')}"
            
            # Generate QR code image
            generate_qr_code(qr_data, qr_filename)
            qr_codes_to_delete.append(qr_filename)

            # --- QR Code Placement ---
            y_start = pdf.get_y()
            
            pdf.cell(150, 15, f"  - ID: {worker_id}, Name: {worker.get('name', 'N/A')}, Age: {worker.get('age', 'N/A')}", ln=False)

            qr_x = pdf.w - 30 
            qr_y = y_start - 3
            pdf.image(qr_filename, x=qr_x, y=qr_y, w=20, h=20)
            
            pdf.ln(18) 
        pdf.line(10, pdf.get_y(), 200, pdf.get_y())
        pdf.ln(5)

    # --- ML Analysis Notes Section ---
    pdf.set_font("Arial", style='B', size=14)
    pdf.cell(0, 10, "ML Analysis Notes", ln=True)
    pdf.set_font("Arial", size=12)
    pdf.multi_cell(0, 7, data.get('mlAnalysisNotes', 'N/A'))

    # Save the PDF
    output_filename = f"{district_name}_regional_report.pdf"
    pdf.output(output_filename)
    print(f"Regional health report PDF created successfully: {output_filename}")
    
    # Clean up temporary QR code images
    for qr_file in qr_codes_to_delete:
        try:
            os.remove(qr_file)
        except OSError as e:
            print(f"Error deleting temporary file {qr_file}: {e}")

if __name__ == "__main__":
    # Load the individual data from the file
    try:
        with open('individual_data.json', 'r') as f:
            individual_data = json.load(f)
            data_type = identify_json_type(individual_data)
            print(f"\nProcessing individual_data.json...")
            if data_type == "individual":
                create_individual_pdf(individual_data)
    except FileNotFoundError:
        print("individual_data.json not found.")
        sys.exit(1)
    except json.JSONDecodeError:
        print("Error: individual_data.json is not a valid JSON file.")
        sys.exit(1)
        
    print("-" * 40)

    # Load the regional data from the file
    try:
        with open('regional_data.json', 'r') as f:
            regional_data = json.load(f)
            data_type = identify_json_type(regional_data)
            print(f"\nProcessing regional_data.json...")
            if data_type == "regional":
                create_regional_pdf(regional_data)
    except FileNotFoundError:
        print("regional_data.json not found.")
        sys.exit(1)
    except json.JSONDecodeError:
        print("Error: regional_data.json is not a valid JSON file.")
        sys.exit(1)