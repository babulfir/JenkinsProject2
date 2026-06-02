const mailTemplate = new Object();

mailTemplate.loginCredentials = (data) => {
  return `
    <!DOCTYPE html>
   <html lang="en">
   <head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  <title>Alo School - Student Credentials</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      font-family: "Segoe UI", Arial, sans-serif;
      background: #e9eef5;
    }
    .container {
      max-width: 650px;
      margin: auto;
      background: rgba(255, 255, 255, 0.96);
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0px 8px 25px rgba(0,0,0,0.12);
    }
    .header {
      text-align: center;
      background: linear-gradient(135deg, #001f54, #0056b3);
   
      color: #ffffff;
      padding: 20px 20px;
    }
    .header img {
      max-width:30%;
      margin-bottom: 10px;
    }
    /* .header h1 {
      margin: 0;
      font-size: 22px;
      letter-spacing: 1px;
      font-weight: 600;
    } */
    .content {
      padding: 30px 28px;
      color: #333333;
      line-height: 1.7;
    }
    .content h2 {
      margin-top: 0;
      font-size: 20px;
      color: #0056b3;
    }
    .credentials {
      background: #f3f7ff;
      border-left: 5px solid #0056b3;
      border-radius: 8px;
      padding: 18px 22px;
      margin: 20px 0;
    }
    .credentials p {
      margin: 8px 0;
      font-size: 15px;
    }
    .credentials strong {
      color: #001f54;
    }
    .footer {
      background: #f5f5f5;
      text-align: center;
      padding: 20px;
      font-size: 13px;
      color: #666666;
    }
    .footer a {
      color: #0056b3;
      text-decoration: none;
    }
    .social-icons {
      width: 200px;
     margin: 12px auto 0px auto;

    }

    .social-icons .icon {
      width: 15px;   /* smaller size */
      height: 15px;
      object-fit: contain;
      transition: transform 0.2s ease;
      padding: 0px 5px;
    }

    .social-icons .icon:hover {
      transform: scale(1.1); /* zoom effect */
    }
  </style>
</head>
<body>
  <div class="email-wrapper">
    <div class="container">
      
      <!-- Header -->
      <div class="header">
        <img src="https://aloinfolive.s3.ap-south-1.amazonaws.com/White%20School%20logo.png" alt="Alo School Logo" >
        <!-- <h1>ALO School of Design & Technology</h1> -->
      </div>

      <!-- Content -->
      <div class="content">
        <h2>Welcome ${data.name},</h2>
        <p>
         We are pleased to welcome you to <strong>ALO School of Design & Technology.</strong>
          Please find your student login credentials below and keep them secure.
        </p>

        <!-- Credentials -->
        <div class="credentials">
          <p><strong>Student ID:</strong> ${data.studentId}</p>
          <p><strong>Email:</strong> ${data.email}</p>
          <p><strong>Password:</strong> ${data.password}</p>
        </div>
      </div>

      <!-- Footer -->
      <div class="footer">
        © 2025 ALO School of Design & Technology <br>
        Visit us at <a href="https://alosodt.com">alosodt.com</a> |  
        Contact: <a href="mailto:contact@alosodt.com">contact@alosodt.com</a>

        <!-- Social Media -->
        <div class="social-icons">
        <a href="https://www.facebook.com/people/Alo-School/" target="_blank">
          <img src="https://cdn-icons-png.flaticon.com/512/733/733547.png" alt="Facebook" class="icon">
        </a>
        <a href="https://www.instagram.com/alo_school_design_technology_/reels/" target="_blank">
          <img src="https://cdn-icons-png.flaticon.com/512/733/733558.png" alt="Instagram" class="icon">
        </a>
        <a href="https://www.linkedin.com/posts/alo-school-of-design-and-technology_designlife-learningdesign-aloschool-activity-7352199278263500800-L9g-" target="_blank">
          <img src="https://cdn-icons-png.flaticon.com/512/733/733561.png" alt="LinkedIn" class="icon">
        </a>
      </div>
      </div>
    </div>
  </div>
</body>
</html>
    `;
};

mailTemplate.invoiceTemplate = async (data) => {
  return `
  <!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Payment Invoice</title>
  <style>
    body {
      margin: 0;
      padding: 20px;
      font-family: 'Segoe UI', Arial, sans-serif;
      background-color: #f5f7fa;
    }
    .invoice-box {
      max-width: 600px;
      margin: auto;
      background: #fff;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.08);
      padding: 20px;
      color: #333;
    }
    .header {
      text-align: center;
      border-bottom: 2px solid #1f2c70;
      padding-bottom: 10px;
    }
    .header img {
      max-width: 120px;
      margin-bottom: 8px;
    }
    .header h2 {
      margin: 5px 0;
      color: #1f2c70;
      font-size: 20px;
    }
    .details {
      margin: 15px 0;
      font-size: 14px;
    }
    .details p {
      margin: 4px 0;
    }
    .table {
      width: 100%;
      border-collapse: collapse;
      margin: 15px 0;
      font-size: 14px;
    }
    .table th, .table td {
      border: 1px solid #ddd;
      padding: 8px;
      text-align: center;
    }
    .table th {
      background: #1f2c70;
      color: #fff;
    }
    .footer {
      margin-top: 15px;
      text-align: center;
      font-size: 12px;
      color: #555;
    }
  </style>
</head>
<body>
  <div class="invoice-box">

    <!-- Header -->
    <div class="header">
      <img src="https://aloinfolive.s3.ap-south-1.amazonaws.com/White%20School%20logo.png" alt="Logo">
      <h2>Payment Invoice</h2>
      <p><small>www.alosodt.com | contact@alosodt.com</small></p>
    </div>

    <!-- Invoice / Student Details -->
    <div class="details">
      <p><strong>Invoice No:</strong> ${data?.receiptId}</p>
      <p><strong>Date:</strong> ${data?.paymentDate}</p>
      <p><strong>Student Name:</strong> ${data?.name}</p>
      <p><strong>Payment Mode:</strong> ${data?.modeOfPayment}</p>
    </div>

    <!-- Paid Fee Table -->
    <table class="table">
      <tr>
        <th>Particulars</th>
        <th>Amount Paid (₹)</th>
      </tr>
      <tr>
        <td>Tuition Fee</td>
        <td>${data?.paidAmount}</td>
      </tr>
    </table>

    <!-- Footer -->
    <div class="footer">
      <p>Thank you for your payment. This confirms that the above amount has been received.</p>
    </div>

  </div>
</body>
</html>
  `;
}
mailTemplate.pendigFeeReceipt = async (data) =>{
  return`
  <!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Pending Fee Reminder</title>
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <style>
    body { margin:0; padding:0; background:#f4f6f8; font-family: Arial, Helvetica, sans-serif; }
    .container { width:100%; max-width:600px; margin:0 auto; background:#ffffff; border-radius:8px; overflow:hidden; box-shadow:0 2px 6px rgba(0,0,0,0.08); }
    .content { padding:20px; color:#222222; font-size:14px; line-height:1.4; }
    .summary { width:100%; margin:14px 0; border-collapse:collapse; }
    .summary td { padding:10px 12px; border:1px solid #e6e9ee; }
    .summary .label { background:#f7f9fc; font-weight:600; }
    .summary .value { text-align:right; font-weight:700; }
    .paid { color:#15803d; }
    .pending { color:#b91c1c; }
    .total { color:#111827; font-size:16px; }
    .note { font-size:12px; color:#6b7280; margin-top:12px; }
    .footer { padding:16px; text-align:center; font-size:12px; color:#6b7280; }
  </style>
</head>
<body>
  <table role="presentation" style="width:100%; border-collapse:collapse; border:0; border-spacing:0;">
    <tr>
      <td align="center" style="padding:20px 10px;">
        <table role="presentation" class="container" style="width:100%; max-width:600px; border-collapse:collapse;">
          
          <!-- Header -->
          <tr>
            <td class="header" style="background:#ef4444; color:#fff; padding:20px; text-align:center;">
              <h1 style="margin:0; font-size:22px;">
                ⚠️ Important Notice: Pending Fees Alert!
              </h1>
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td class="content">
              <p>Hello <strong>${data.name}</strong>,</p>
              <p>This is a reminder that as of <strong>${data.date}</strong>, you still have pending fees for your course </p>

              <table class="summary" role="presentation">
                <tr>
                  <td class="label total">Total Course Fee</td>
                  <td class="value total">₹ ${data.totalFee}</td>
                </tr>
                <tr>
                  <td class="label">Paid Amount</td>
                  <td class="value paid">₹ ${data.paidFee}</td>
                </tr>
                <tr>
                  <td class="label">Pending Amount</td>
                  <td class="value pending">₹ ${data. pendingFee}</td>
                </tr>
              </table>

              <!-- Note -->
              <p class="note">
                Note:  If you have already paid, please ignore this message or contact contact@alosodt.com.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="footer">
              © 2025 Alo school design and technoloy<br>
              Contact: contact@alosodt.com. | Phone: +91 9994725508
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `
}
module.exports = mailTemplate;
