import multer from "multer";
import fs from "fs";
import path from "path";

export const allowedExtensions = {
  image: ["image/png", "image/jpeg"],
  video: ["video/mp4"]
}

export const Multer = ({ customPath = "generals", customExtensions = [] }) => {
  const fullPath = path.join("uploads", customPath);


  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }

  const storage = multer.diskStorage({
    // destination: function (req, file, cb) {
    //   cb(null, fullPath);
    // },
    // filename: function (req, file, cb) {
    //   const uniqueSuffix =
    //     Date.now() + "-" + Math.round(Math.random() * 1e9);
    //   cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
    // },
  });

  function fileFilter(req, file, cb) {

    if (!customExtensions.includes(file.mimetype)) {
      cb(new Error('inValid file'))
    } else {
      cb(null, true)

    }


  }

  const upload = multer({ storage });
  return upload;
};
