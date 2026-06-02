const leaveMailTemplate = new Object();

leaveMailTemplate.leaveMailTemplate = (payload) => {
  return `
  <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              background:#f9f9f9; padding:20px; color:#333;">
    <div style="max-width:600px; margin:auto; background:#fff; 
                border-radius:12px; box-shadow:0 4px 12px rgba(0,0,0,0.1); 
                overflow:hidden; border:1px solid #e6e6e6;">
      
      <!-- Header -->
      <div style="background:linear-gradient(135deg, #4facfe, #00f2fe); 
                  color:white; padding:20px; text-align:center;">
        <h2 style="margin:0;">Leave Request</h2>
        <p style="margin:0; font-size:14px;">Submitted by ${payload.name}</p>
      </div>

      <!-- Body -->
      <div style="padding:20px;">
        <p style="font-size:16px;">Dear Sir/Madam,</p>
        <p style="line-height:1.6;">
          I, <strong>${payload.name}</strong> (Student ID: 
          <strong>${payload.studentId}</strong>), request leave from 
          <strong>${payload.fromDate}</strong> to 
          <strong>${payload.toDate}</strong> 
          (<strong>${payload.noOfDays} day(s)</strong>) due to 
          <strong>${payload.leaveType}</strong>.
        </p>

        <!-- Details Section -->
        <div style="margin:20px 0; border:1px solid #ddd; border-radius:8px; 
                    overflow:hidden;">
          <table style="width:100%; border-collapse:collapse; font-size:14px;">
            <tr style="background:#f4f8ff;">
              <td style="padding:12px; font-weight:600;">Leave Type</td>
              <td style="padding:12px;">${payload.leaveType}</td>
            </tr>
            <tr>
              <td style="padding:12px; font-weight:600;">From</td>
              <td style="padding:12px;">${payload.fromDate}</td>
            </tr>
            <tr style="background:#f4f8ff;">
              <td style="padding:12px; font-weight:600;">To</td>
              <td style="padding:12px;">${payload.toDate}</td>
            </tr>
            <tr>
              <td style="padding:12px; font-weight:600;">No. of Days</td>
              <td style="padding:12px;">${payload.noOfDays}</td>
            </tr>
            <tr style="background:#f4f8ff;">
              <td style="padding:12px; font-weight:600;">Request Date</td>
              <td style="padding:12px;">${payload.date}</td>
            </tr>
          </table>
        </div>

        <!-- Description -->
        <p style="margin-top:10px;"><strong>Description:</strong></p>
        <p style="background:#fefefe; border-left:4px solid #4facfe; 
                  padding:12px; border-radius:6px; line-height:1.5;">
          ${payload.discription}
        </p>

        <p style="margin-top:20px;">Kindly consider my request and grant me permission for the mentioned leave.</p>
        <p>Thank you.</p>
        
        <p style="margin-top:30px; font-weight:bold;">Sincerely,<br>${payload.name}</p>
      </div>

      <!-- Footer -->
      <div style="background:#f9f9f9; text-align:center; padding:15px; 
                  font-size:12px; color:#888; border-top:1px solid #eee;">
        <p style="margin:0;">Leave Management System - College Design Dept.</p>
      </div>
    </div>
  </div>
  `;
};

leaveMailTemplate.permissionTemplate = async(payload) =>{
 return `
  <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              background:#f9f9f9; padding:20px; color:#333;">
    <div style="max-width:600px; margin:auto; background:#fff; 
                border-radius:12px; box-shadow:0 4px 12px rgba(0,0,0,0.1); 
                overflow:hidden; border:1px solid #e6e6e6;">
      
      <!-- Header -->
      <div style="background:linear-gradient(135deg, #4facfe, #00f2fe); 
                  color:white; padding:20px; text-align:center;">
        <h2 style="margin:0;">Permission Request</h2>
        <p style="margin:0; font-size:14px;">Submitted by ${payload.name}</p>
      </div>

      <!-- Body -->
      <div style="padding:20px;">
        <p style="font-size:16px;">Dear Sir/Madam,</p>
        <p style="line-height:1.6;">
          I, <strong>${payload.name}</strong> (Student ID: 
          <strong>${payload.studentId}</strong>), request 
          <strong>${payload.leaveType}</strong> on 
          <strong>${payload.permissionDate}</strong> from 
          <strong>${payload.startTime}</strong> to 
          <strong>${payload.endTime}</strong> 
          (<strong>${payload.permissionTime} hour(s)</strong>).
        </p>

        <!-- Details Section -->
        <div style="margin:20px 0; border:1px solid #ddd; border-radius:8px; 
                    overflow:hidden;">
          <table style="width:100%; border-collapse:collapse; font-size:14px;">
            <tr style="background:#f4f8ff;">
              <td style="padding:12px; font-weight:600;">Leave Type</td>
              <td style="padding:12px;">${payload.leaveType}</td>
            </tr>
            <tr>
              <td style="padding:12px; font-weight:600;">Permission Date</td>
              <td style="padding:12px;">${payload.permissionDate}</td>
            </tr>
            <tr style="background:#f4f8ff;">
              <td style="padding:12px; font-weight:600;">Start Time</td>
              <td style="padding:12px;">${payload.startTime}</td>
            </tr>
            <tr>
              <td style="padding:12px; font-weight:600;">End Time</td>
              <td style="padding:12px;">${payload.endTime}</td>
            </tr>
            <tr style="background:#f4f8ff;">
              <td style="padding:12px; font-weight:600;">Permission Hours</td>
              <td style="padding:12px;">${payload.permissionTime}</td>
            </tr>
            <tr>
              <td style="padding:12px; font-weight:600;">Request Date</td>
              <td style="padding:12px;">${payload.date}</td>
            </tr>
          </table>
        </div>

        <!-- Description -->
        <p style="margin-top:10px;"><strong>Description:</strong></p>
        <p style="background:#fefefe; border-left:4px solid #4facfe; 
                  padding:12px; border-radius:6px; line-height:1.5;">
          ${payload.discription || "N/A"}
        </p>

        <p style="margin-top:20px;">Kindly consider my request and grant me permission for the mentioned hours.</p>
        <p>Thank you.</p>
        
        <p style="margin-top:30px; font-weight:bold;">Sincerely,<br>${payload.name}</p>
      </div>

      <!-- Footer -->
      <div style="background:#f9f9f9; text-align:center; padding:15px; 
                  font-size:12px; color:#888; border-top:1px solid #eee;">
        <p style="margin:0;">Leave Management System - College Design Dept.</p>
      </div>
    </div>
  </div>
  `;
};


leaveMailTemplate.approvedMail = async(payload) =>{
  return `
  <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              background:#f9f9f9; padding:20px; color:#333;">
    <div style="max-width:600px; margin:auto; background:#fff; 
                border-radius:12px; box-shadow:0 4px 12px rgba(0,0,0,0.1); 
                overflow:hidden; border:1px solid #e6e6e6;">
      
      <!-- Header -->
      <div style="background:linear-gradient(135deg, #4facfe, #00f2fe); 
                  color:white; padding:20px; text-align:center;">
        <h2 style="margin:0;">Leave Approved</h2>
        <p style="margin:0; font-size:14px;">Dear ${payload.name},</p>
      </div>

      <!-- Body -->
      <div style="padding:20px;">
        <p style="font-size:16px;">We are pleased to inform you that your leave request has been <strong>approved</strong>.</p>
        
        <!-- Details Section -->
        <div style="margin:20px 0; border:1px solid #ddd; border-radius:8px; 
                    overflow:hidden;">
          <table style="width:100%; border-collapse:collapse; font-size:14px;">
            <tr style="background:#f4f8ff;">
              <td style="padding:12px; font-weight:600;">Leave Type</td>
              <td style="padding:12px;">${payload.leaveType}</td>
            </tr>
            <tr>
              <td style="padding:12px; font-weight:600;">From</td>
              <td style="padding:12px;">${payload.startDate}</td>
            </tr>
            <tr style="background:#f4f8ff;">
              <td style="padding:12px; font-weight:600;">To</td>
              <td style="padding:12px;">${payload.endDate}</td>
            </tr>
            <tr>
              <td style="padding:12px; font-weight:600;">Number of Days</td>
              <td style="padding:12px;">${payload.noOfDays}</td>
            </tr>
          </table>
        </div>

        <p style="margin-top:20px;">Please plan accordingly and thank you for following the leave process.</p>
        <p>Best regards,</p>
        <p style="margin-top:10px; font-weight:bold;">Leave Management Team</p>
      </div>

      <!-- Footer -->
      <div style="background:#f9f9f9; text-align:center; padding:15px; 
                  font-size:12px; color:#888; border-top:1px solid #eee;">
        <p style="margin:0;">Leave Management System - Alo School design and Technoloy.</p>
      </div>
    </div>
  </div>
  `
}


leaveMailTemplate.rejectMail = async(payload) =>{
  return `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background:#f4f6f9; padding:30px; color:#333;">
  <div style="max-width:650px; margin:auto; background:#ffffff; border-radius:16px; box-shadow:0 6px 18px rgba(0,0,0,0.1); overflow:hidden; border:1px solid #eaeaea;">
    
    <!-- Header -->
    <div style="background:linear-gradient(135deg, #ff6b6b, #d32f2f); padding:25px; text-align:center; color:#fff;">
      <h1 style="margin:0; font-size:22px; letter-spacing:1px;">🚫 Leave Request Rejected</h1>
    </div>

    <!-- Body -->
    <div style="padding:25px;">
      <p style="font-size:16px; margin-bottom:10px;">Hello <strong>${payload.name}</strong>,</p>

      <p style="font-size:15px; line-height:1.6;">
        We regret to inform you that your request for 
        <span style="color:#d32f2f; font-weight:bold;">${payload.leaveType}</span> has been 
        <span style="color:#e63946; font-weight:bold;">rejected</span>.
      </p>

      <p style="margin-top:20px; font-weight:600;">Reason for rejection:</p>
      <div style="background:#fff5f5; padding:15px; border-left:5px solid #e63946; border-radius:8px; margin:10px 0; font-style:italic;">
        ${payload.rejectReason || "No reason provided"}
      </div>

      <p style="margin-top:25px; font-size:15px;">If you believe this was an error or need clarification, kindly reach out to the administration team.</p>



    <!-- Footer -->
    <div style="background:#f9f9f9; padding:15px; text-align:center; font-size:13px; color:#666;">
      <p style="margin:0;">© ${new Date().getFullYear()} Leave Management System. All rights reserved.</p>
    </div>

  </div>
</div>
  `
}
leaveMailTemplate.permissionApprovedTemplate = async (payload) => {
  return `
  <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              background:#f9f9f9; padding:20px; color:#333;">
    <div style="max-width:600px; margin:auto; background:#fff; 
                border-radius:12px; box-shadow:0 4px 12px rgba(0,0,0,0.1); 
                overflow:hidden; border:1px solid #e6e6e6;">
      
      <!-- Header -->
      <div style="background:linear-gradient(135deg, #4facfe, #00f2fe); 
                  color:white; padding:20px; text-align:center;">
        <h2 style="margin:0;">Permission Approved</h2>
        <p style="margin:0; font-size:14px;">For ${payload.name}</p>
      </div>

      <!-- Body -->
      <div style="padding:20px;">
        <p style="font-size:16px;">Dear ${payload.name},</p>
        <p style="line-height:1.6;">
          Your <strong>${payload.leaveType}</strong> request on 
          <strong>${payload.permissionDate}</strong> from 
          <strong>${payload.startTime}</strong> to 
          <strong>${payload.endTime}</strong> 
          (<strong>${payload.permissionTime} hour(s)</strong>) has been 
          <span style="color:green; font-weight:bold;">approved</span>.
        </p>

        <!-- Details Section -->
        <div style="margin:20px 0; border:1px solid #ddd; border-radius:8px; 
                    overflow:hidden;">
          <table style="width:100%; border-collapse:collapse; font-size:14px;">
            <tr style="background:#f4f8ff;">
              <td style="padding:12px; font-weight:600;">Leave Type</td>
              <td style="padding:12px;">${payload.leaveType}</td>
            </tr>
            <tr>
              <td style="padding:12px; font-weight:600;">Permission Date</td>
              <td style="padding:12px;">${payload.permissionDate}</td>
            </tr>
            <tr style="background:#f4f8ff;">
              <td style="padding:12px; font-weight:600;">Start Time</td>
              <td style="padding:12px;">${payload.startTime}</td>
            </tr>
            <tr>
              <td style="padding:12px; font-weight:600;">End Time</td>
              <td style="padding:12px;">${payload.endTime}</td>
            </tr>
            <tr style="background:#f4f8ff;">
              <td style="padding:12px; font-weight:600;">Permission Hours</td>
              <td style="padding:12px;">${payload.permissionTime}</td>
            </tr>
          </table>
        </div>

        <p style="margin-top:20px;">We appreciate your cooperation. Please make sure to adhere to the approved schedule.</p>
        
        <p style="margin-top:30px; font-weight:bold;">Regards,<br>Leave Management Team</p>
      </div>

      <!-- Footer -->
      <div style="background:#f9f9f9; text-align:center; padding:15px; 
                  font-size:12px; color:#888; border-top:1px solid #eee;">
        <p style="margin:0;">Leave Management System - College Design Dept.</p>
      </div>
    </div>
  </div>
  `;
};




















module.exports = leaveMailTemplate