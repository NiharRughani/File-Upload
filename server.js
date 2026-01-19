import express from "express";
import mongoose from "mongoose";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import path from "path";
const app = express();
import { File } from "./models/FileHandle.js";
const port = 1000;

cloudinary.config({
  cloud_name: "<process.env.cloud_name">,// Please Insert Your Own cloud name
  api_key: "<process.env.ApiKey">,   // Please Insert Your Own Api key
  api_secret: "<process.env.ApiSecret>", // Please Insert Your Own Api secret
});

mongoose
  .connect(
    "process.env.DBURL",//please enter your database link here
    { dbname: "Nodejs_course_mastery" },
  )
  .then(() => console.log("MongoDb Connected..!"))
  .catch((err) => console.log(err));

// rendering ejs file

app.get("/", (req, res) => {
  res.render("index.ejs", { url: null });
  console.log("inside the server");
});

const storage = multer.diskStorage({
  destination: "./public/uploads",
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + path.extname(file.originalname);
    cb(null, file.fieldname + "-" + uniqueSuffix);
  },
});

const upload = multer({ storage: storage });

app.post("/upload", upload.single("file"), async (req, res) => {
  const file = req.file.path; //path where file is stored in local system
  console.log("file path is ", file);
  const cloudinaryRes = await cloudinary.uploader.upload(file, {
    folder: "NodeJS_Mastery_Course",
  });

  //saving to mongoDB
  const db = await File.create({
    filename: cloudinaryRes.original_filename,
    public_id: cloudinaryRes.public_id,
    imgUrl: cloudinaryRes.secure_url,
  });

  res.render("index.ejs", { url: cloudinaryRes.secure_url });

  // res.json({ message: "file uploaded", cloudinaryRes });
});

app.listen(port, () => {
  console.log(`server is running on http://localhost:${port}`);
});


