 const express=require('express');
 const app=express();
 const port=3000;
 const path=require("path");

 const { name } = require("ejs");
const methodOverride=require('method-override');
const ejsMate=require("ejs-mate");  

app.use(methodOverride("_method"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

 app.engine("ejs",ejsMate);
 app.set("view engine","ejs");  // view Ejs file
 app.set("views",path.join(__dirname,"/views"))
 app.use(express.static(path.join(__dirname,"/public"))); // for applying the css and Js form public folder
 const fs = require("fs");

 const DB_FILE = "./student_data.json";
 function readDB() {
  return JSON.parse(fs.readFileSync(DB_FILE));
}

// Utility: Write DB
function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

 app.listen(port,()=>{
    console.log(`Starting at port ${port} `);
 })

app.get("/home",(req,res)=>{
    res.render('E:\\B.tech\\Delta5.0\\Student_Result_Managment_System\\Project\\views\\Pages\\home.ejs')
 })

app.get("/home/student",(req,res)=>{
    res.render('E:\\B.tech\\Delta5.0\\Student_Result_Managment_System\\Project\\views\\Pages\\student.ejs')
 })

// route to get all the student .
app.get("/home/student/view",async(req,res)=>{
     const db = await readDB();
     res.render("Pages/Student_list", { students: db.students });
})

// Add the new Student
app.get("/home/student/add",(req,res)=>{
    res.render('E:\\B.tech\\Delta5.0\\Student_Result_Managment_System\\Project\\views\\Pages\\Add_student.ejs')
 })

app.post("/home/student/add", async(req, res) => {
   let{name ,address ,section ,universityRollNo ,course}=req.body;
  const db = readDB();
  const newStudent = {
    id: Date.now(),
    name:name,
    address:address,
    course:course,
    section:section,
    universityRollNo:universityRollNo,
  };
  await db.students.push(newStudent);
  await writeDB(db);
  res.redirect("/home/student/view");
});

// Update route
app.get("/home/student/:id/Update_Student",async(req,res)=>{
   let {id}=req.params;
   const db = readDB();
   const student = db.students.find(s => s.id == req.params.id);
   res.render("E:\\B.tech\\Delta5.0\\Student_Result_Managment_System\\Project\\views\\Pages\\Update_Student.ejs",{student});
})

app.patch("/home/student/:id",async(req,res)=>{
   let {id}=req.params;
   let{name ,address ,section ,universityRollNo ,course}=req.body;
   const db = readDB();
   const index = db.students.findIndex(s => s.id == id); // finding the similar index in Students.

   if (index === -1) return res.send("Student not found.");

    // Update fields
    db.students[index].name = name;
    db.students[index].address = address;
    db.students[index].section = section;
    db.students[index].universityRollNo = universityRollNo;
    db.students[index].course = course;

    writeDB(db);

    res.redirect("/home/student/view");

});

// delete the Student
app.delete("/home/student/:id", (req, res) => {
    const { id } = req.params;

    const db = readDB();

    const remaining = db.students.filter(s => s.id != id);
    db.students = remaining;
    writeDB(db);

    res.redirect("/home/student/view");
});
// --------------------------------------------------------------------------------------------------------------------------------------------------------------
// Show search form
app.get("/home/result", (req, res) => {
    res.render("Pages/result.ejs");
});

// Search by Roll Number
app.post("/home/result/search", (req, res) => {
    const { rollno,name } = req.body;

    const db = readDB();
    const student = db.students.find(s => s.universityRollNo == rollno && s.name==name);

    if (!student) {
        return res.send(" No student found with Roll Number: " + rollno );
    }

    res.redirect(`/home/result/result_view/${rollno}`);
});

// Result View Page
app.get("/home/result/result_view/:rollno", (req, res) => {
    const { rollno } = req.params;

    const db = readDB();
    const student = db.students.find(s => s.universityRollNo == rollno);

    if (!student) {
        return res.send("Student not found!");
    }

    if (!student.result) {
        return res.send("Result not uploaded for this student.");
    }

    res.render("Pages/result_view.ejs", { student });
});