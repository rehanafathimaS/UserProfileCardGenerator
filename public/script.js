
const profileForm = document.getElementById("profileForm");
const profileContainer = document.getElementById("profileContainer");
const generateBtn = document.getElementById("generateBtn");

// Create or retrieve a unique visitor ID
let visitorId = localStorage.getItem("visitorId");

if (!visitorId) {
    visitorId = crypto.randomUUID();
    localStorage.setItem("visitorId", visitorId);
}
async function loadProfiles() {
    try {
        const response = await fetch("/profiles", {
            headers: {
                "x-visitor-id": visitorId
            }
        });

        const profiles = await response.json();

        profileContainer.innerHTML = "";

        profiles.forEach(profile => {
            displayProfile(profile);
        });

    } catch (error) {
        console.error("Error loading profiles:", error);
    }
}

// Display profile card
function displayProfile(profile) {
    const card = document.createElement("div");
    card.className = "profile-card";

    // Profile photo
    if (profile.photo) {
        const photo = document.createElement("img");
        photo.src = profile.photo;
        photo.alt = profile.name + "'s profile photo";
        card.appendChild(photo);
    }

    // Name
    const name = document.createElement("h3");
    name.textContent = profile.name;
    card.appendChild(name);

    // Professional title
    const title = document.createElement("p");
    title.className = "job-title";
    title.textContent = profile.title;
    card.appendChild(title);

    // Bio
    const bio = document.createElement("p");
    bio.className = "bio";
    bio.textContent = profile.bio;
    card.appendChild(bio);

    
// Skills section
const skillsSection = document.createElement("div");
skillsSection.className = "skills-section";

// Skills heading
const skillsHeading = document.createElement("h4");
skillsHeading.textContent = "TECHNICAL SKILLS";
skillsHeading.className = "skills-heading";

skillsSection.appendChild(skillsHeading);

// Skills badges
const skillsContainer = document.createElement("div");
skillsContainer.className = "skills";

profile.skills.forEach(skill => {
    const badge = document.createElement("span");
    badge.className = "skill-badge";
    badge.textContent = skill;
    skillsContainer.appendChild(badge);
});

skillsSection.appendChild(skillsContainer);
card.appendChild(skillsSection);


    // Social and portfolio links
    const linksContainer = document.createElement("div");
    linksContainer.className = "profile-links";

    const links = [
        { label: "LinkedIn", url: profile.linkedin },
        { label: "GitHub", url: profile.github },
        { label: "Portfolio", url: profile.portfolio }
    ];

    links.forEach(item => {
        if (item.url) {
            const link = document.createElement("a");
            link.href = item.url;
            link.textContent = item.label;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            linksContainer.appendChild(link);
        }
    });

    card.appendChild(linksContainer);

    profileContainer.appendChild(card);
}

// Submit profile form
profileForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(profileForm);

    formData.append("visitorId", visitorId);

    generateBtn.disabled = true;
    generateBtn.textContent = "Generating...";

    try {
        const response = await fetch("/profiles", {
            method: "POST",
            body: formData
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || "Unable to create profile");
            return;
        }

        displayProfile(result);
        profileForm.reset();

        alert("Profile created successfully!");

    } catch (error) {
        console.error("Error creating profile:", error);
        alert("Something went wrong. Please try again.");

    } finally {
        generateBtn.disabled = false;
        generateBtn.textContent = "Generate Profile Card";
    }
});

// Load profiles when page opens
loadProfiles();
