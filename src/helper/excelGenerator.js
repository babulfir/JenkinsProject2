const excelExport  = new Object();
const ExcelJs  = require('exceljs');

excelExport.studentExcelExport = async (resData) => {
  const workbook = new ExcelJs.Workbook();
  const worksheet = workbook.addWorksheet("Student Details");

  // Define headers
  worksheet.columns = [
    { header: "Student ID", key: "studentId", width: 15 },
    { header: "Student Name", key: "name", width: 25 },
    { header: "Email", key: "email", width: 30 },
    { header: "Mobile No", key: "mobileNo", width: 20 },
    { header: "Emergency Mobile No", key: "alterMobileNo", width: 20 },
    { header: "Blood Group", key: "blood", width: 10 },
    { header: "Father Name", key: "fatherName", width: 20 },
    { header: "Qualification", key: "qualification", width: 20 },
    { header: "Course", key: "courseName", width: 25 },
    { header: "Batch", key: "batchName", width: 20 },
    { header: "Total Fee", key: "totalFee", width: 15 },
    { header: "Paid Fee", key: "paidFee", width: 15 },
    { header: "Pending Fee", key: "pendingFee", width: 15 },
    { header: "Status", key: "status", width: 15 },
  ];

  // Map rows from API response
  resData.data.forEach((student) => {
    worksheet.addRow({
      studentId: student.studentId || "",
      name: student.name || "",
      email: student.email || "",
      mobileNo: student.mobileNo || "",
      alterMobileNo: student.alterMobileNo || "",
      blood: student.blood || "",
      fatherName: student.fatherName || "",
      qualification: student.qualification || "",
      courseName: student.courseDetails?.courseName || "",
      batchName: student.batchDetails?.batchName || "",
      totalFee: student.totalFee || 0,
      paidFee: student.paidFee || 0,
      pendingFee: student.pendingFee || 0,
      status: student.status || "",
    });
  });

  // Styling header row
  worksheet.getRow(1).eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "4472C4" }, 
    };
  });
  const buffer = await workbook.xlsx.writeBuffer();
  const base64 = buffer.toString("base64");
  return base64;
 
};


excelExport.attendanceExcelExport = async (data) => {
  const workbook = new ExcelJs.Workbook();
  const worksheet = workbook.addWorksheet("Attendance Report");

  // Define headers for attendance
  worksheet.columns = [
    { header: "Date", key: "date", width: 15 },
    { header: "Student ID", key: "studentId", width: 15 },
    { header: "Student Name", key: "name", width: 25 },
    { header: "Email", key: "email", width: 30 },
    { header :"Student Status", key: "status", width: 15 },
    { header: "Mobile No", key: "mobileNo", width: 20 },
    { header: "In Time", key: "inTime", width: 15 },
    { header: "Out Time", key: "outTime", width: 15 },
    { header :"Attendance Status", key: "Attendance-status", width: 25 },
    { header: "Total Work Hours", key: "totalWorkHours", width: 20 },
    { header: "Permission Hours", key: "permissionHours", width: 20 },
  ];

  // Map rows from API response
  data.data.forEach((attendance) => {
    worksheet.addRow({
      date: attendance.date ? new Date(attendance.date).toLocaleDateString("en-GB") : "",
      studentId: attendance.userDetails?.studentId || "",
      name: attendance.userDetails?.name || "",
      email: attendance.userDetails?.email || "",
      mobileNo: attendance.userDetails?.mobileNo || "",
      inTime: attendance.inTime ? new Date(attendance.inTime).toLocaleTimeString() : 'N/A',
      outTime: attendance.outTime ?new Date(attendance.outTime).toLocaleTimeString() : 'N/A',
      totalWorkHours: attendance.totalWorkHours || "00:00",
      permissionHours: attendance.permissionHours || 0,
      attendanceStatus: attendance?.onLeave ? 'On Leave' : (attendance?.status ? 'Present' : 'Absent'),
    });
  });

  // Styling header row
  worksheet.getRow(1).eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "4472C4" },
    };
    cell.alignment = { vertical: "middle", horizontal: "center" };
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return buffer.toString("base64");
};


excelExport.feeExcelExport = async (data) => {
  const workbook = new ExcelJs.Workbook();
  const worksheet = workbook.addWorksheet("Fee Report");

  // Define headers
  worksheet.columns = [
    { header: "Date", key: "date", width: 15 },
    { header: "Student ID", key: "studentId", width: 15 },
    { header: "Student Name", key: "name", width: 25 },
    { header: "Email", key: "email", width: 35 },
    { header: "Mobile No", key: "mobileNo", width: 20 },
    { header: "Course Name", key: "courseName", width: 20 },
    { header: "Batch Name", key: "batchName", width: 20 },
    { header: "Total Fee", key: "totalFee", width: 15 },
    { header: "Paid Fee", key: "paidFee", width: 15 },
    { header: "Pending Fee", key: "pendingFee", width: 15 },
    { header: "Semester", key: "noOfSem", width: 15 },
  ];

  // Add data rows
 data. data.forEach((item) => {
    worksheet.addRow({
      date: new Date(item.paymentDate).toLocaleDateString("en-IN"), // Format date
      studentId: item.studentId,
      name: item.userDetails?.name,
      email: item.userDetails?.email,
      mobileNo: item.userDetails?.mobileNo,
      courseName: item.courseDetails?.courseName,
      batchName: item.batchDetails?.batchName,
      totalFee: item.totalFeeAmount,
      paidFee: item.paidAmount,
      pendingFee: item.pendingAmount,
      noOfSem: item.noOfsem, // From main object
    });
  });

    // Styling header row
  worksheet.getRow(1).eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "4472C4" },
    };
    cell.alignment = { vertical: "middle", horizontal: "center" };
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return buffer.toString("base64");


  
};

excelExport.userpassword = async (data)=>{
   const workbook = new ExcelJs.Workbook();
  const worksheet = workbook.addWorksheet("username && password");
    worksheet.columns = [
    { header: "username", key: "email", width: 40 },
    { header: "Password", key: "password", width: 40 },
    
  ];
   data.forEach((item) => {
    worksheet.addRow({
      email: item.email,
      password: item.password
    });
  });
  const buffer = await workbook.xlsx.writeBuffer();
  return buffer.toString("base64");


}

excelExport.performanceExcelExport = async (data) => {
  const workbook = new ExcelJs.Workbook();
  const worksheet = workbook.addWorksheet("Academic Report");

  const subjectSet = new Set();

  data.forEach(student => {
    student.Marks.forEach(mark => {
      subjectSet.add(mark.subjectName);
    });
  });

  const subjects = Array.from(subjectSet);

  const columns = [
    { header: "Student ID", key: "studentId", width: 18 },
    { header: "Student Name", key: "name", width: 25 },
    { header: "Email", key: "email", width: 30 },
    { header: "Mobile No", key: "mobileNo", width: 18 },
    { header: "Course Name", key: "courseName", width: 25 },
    { header: "Batch Name", key: "batchName", width: 20 },
    { header: "Semester", key: "exam", width: 15 },
    { header: "Academic", key: "Academic", width: 15 },
  ];

  subjects.forEach(sub => {
    columns.push({ header: sub, key: sub, width: 30 });
  });

  columns.push(
    { header: "Total", key: "total", width: 12 },
    { header: "Average", key: "average", width: 12 }
  );

  worksheet.columns = columns;

  data.forEach(student => {
    const row = {
      studentId: student.userDetails?.studentId || "",
      name: student.userDetails?.name || "",
      email: student.userDetails?.email || "",
      mobileNo: student.userDetails?.mobileNo || "",
      courseName: student.courseDetails?.courseName || "",
      batchName: student.batchDetails[0].batchName || "",
      Academic: student.Academic,
      exam: student.exam,
      total: student.total,
      average: student.average
    };

    student.Marks.forEach(mark => {
      row[mark.subjectName] = mark.mark;
    });

    worksheet.addRow(row);
  });

  // Header Style
  worksheet.getRow(1).eachCell(cell => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "4472C4" }
    };
    cell.alignment = { horizontal: "center" };
  });

  // Return buffer
  const buffer = await workbook.xlsx.writeBuffer();
  return buffer.toString("base64");
};

module.exports = excelExport