
const express = require("express");
const fs = require("fs");
const path = require("path");
const multer = require("multer");

const app = express();
const PORT = process.env.PORT || 3000;

const uploadDir = path.join(__dirname, "uploads");
const dataFile = path.join(__dirname, "profiles.json");

fs.mkdirSync(uploadDir, { recursive: true });

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(uploadDir));

// Image upload configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        cb(null, Date.now() + extension);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only JPG, PNG and WEBP images are allowed."));
        }
    }
});

// Read saved profiles
function readProfiles() {
    if (!fs.existsSync(dataFile)) {
        fs.writeFileSync(dataFile, "[]");
    }

    return JSON.parse(fs.readFileSync(dataFile, "utf8"));
}

// Save profiles
function saveProfiles(profiles) {
    fs.writeFileSync(
        dataFile,
        JSON.stringify(profiles, null, 2)
    );
}

// Get profiles belonging to one visitor
app.get("/profiles", (req, res) => {
    const visitorId = req.headers["x-visitor-id"];

    if (!visitorId) {
        return res.status(400).json({
            message: "Visitor ID is required."
        });
    }

    const profiles = readProfiles();

    const visitorProfiles = profiles.filter(
        profile => profile.visitorId === visitorId
    );

    res.json(visitorProfiles);
});

// Create a new profile
app.post("/profiles", upload.single("profilePhoto"), (req, res) => {
    const {
        visitorId,
        name,
        title,
        bio,
        skills,
        linkedin,
        github,
        portfolio
    } = req.body;

    if (!visitorId || !name || !title || !bio || !skills) {
        return res.status(400).json({
            message: "Please fill in all required fields."
        });
    }

    const validUrl = (value) => {
        if (!value) return true;

        try {
            const url = new URL(value);
            return ["http:", "https:"].includes(url.protocol);
        } catch {
            return false;
        }
    };

    if (![linkedin, github, portfolio].every(validUrl)) {
        return res.status(400).json({
            message: "Please enter valid website URLs."
        });
    }

    const newProfile = {
        id: Date.now().toString(),
        visitorId,
        name: name.trim(),
        title: title.trim(),
        bio: bio.trim(),
        skills: skills.split(",")
            .map(skill => skill.trim())
            .filter(Boolean),
        linkedin: linkedin || "",
        github: github || "",
        portfolio: portfolio || "",
        photo: req.file ? `/uploads/${req.file.filename}` : ""
    };

    const profiles = readProfiles();

    profiles.push(newProfile);
    saveProfiles(profiles);

    res.status(201).json(newProfile);
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
