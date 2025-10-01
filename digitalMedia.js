const fs = require("fs").promises;
const path = require("path");
const promptSync = require("prompt-sync")();

/**
 * Load and parse a JSON file
 * @param {string} filePath - Path to the JSON file
 * @returns {Promise<any>} Parsed JSON content
 */
async function loadJsonFile(filePath) {
  const content = await fs.readFile(filePath);
  return JSON.parse(content);
}

/**
 * Save data to a JSON file
 * @param {string} filePath - Path to the JSON file
 * @param {any} data - Data to save (will be JSON stringified)
 * @returns {Promise<void>}
 */
async function saveJsonFile(filePath, data) {
  const text = JSON.stringify(data);
  await fs.writeFile(filePath, text);
}

/**
 * Load photos from photos.json
 * @returns {Promise<Array>} Array of photo objects
 */
async function loadPhotos() {
  return await loadJsonFile("photos.json");
}

/**
 * Load albums from albums.json
 * @returns {Promise<Array>} Array of album objects
 */
async function loadAlbums() {
  return await loadJsonFile("albums.json");
}

/**
 * Save updated photos back to photos.json
 * @param {Array} photos - Array of photo objects to save
 * @returns {Promise<void>}
 */
async function savePhotos(photos) {
  await saveJsonFile("photos.json", photos);
}

/**
 * Find a photo by its ID
 * @param {Array} photos - Array of photo objects
 * @param {number} photoId - ID of the photo to find
 * @returns {object|null} Matching photo object or null if not found
 */
function findPhotoById(photos, photoId) {
  for (let i = 0; i < photos.length; i++) {
    const p = photos[i];
    if (p.id === photoId) {
      return p;
    }
  }
  return null;
}

/**
 * Find an album by its ID
 * @param {Array} albums - Array of album objects
 * @param {number} albumId - ID of the album to find
 * @returns {object|null} Matching album object or null if not found
 */
function findAlbumById(albums, albumId) {
  for (let i = 0; i < albums.length; i++) {
    const a = albums[i];
    if (a.id === albumId) {
      return a;
    }
  }
  return null;
}

/**
 * Format a raw date into a human-readable string
 * @param {string|number} rawDate - Date string or timestamp
 * @returns {string} Formatted date (e.g. "January 1, 2025")
 */
function formatDate(rawDate) {
  const d = new Date(rawDate);
  if (isNaN(d.getTime())) {
    return String(rawDate);
  }
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const monthName = months[d.getUTCMonth()];
  const day = d.getUTCDate();
  const year = d.getUTCFullYear();
  return monthName + " " + day + ", " + year;
}

/**
 * Display details of a photo in the console
 * @param {object} photo - The photo object
 * @param {Array} albums - Array of album objects (used to show album names)
 */
function displayPhotoInfo(photo, albums) {
  console.log("Filename: " + photo.filename);
  console.log(" Title: " + photo.title);
  console.log("  Date: " + formatDate(photo.date));

  const albumNames = [];
  for (let i = 0; i < photo.albums.length; i++) {
    const aid = photo.albums[i];
    const albumObj = findAlbumById(albums, aid);
    if (albumObj !== null) {
      albumNames.push(albumObj.name);
    }
  }
  console.log("Albums: " + albumNames.join(", "));
  console.log("  Tags: " + photo.tags.join(", "));
}

/**
 * Feature: Find photo by ID and show its details
 * @returns {Promise<void>}
 */
async function featureFindPhoto() {
  const photos = await loadPhotos();
  const albums = await loadAlbums();
  const photoId = Number(promptSync("Photo ID? "));
  if (isNaN(photoId)) {
    console.log("That's not a valid ID, try again.");
    return;
  }
  const photo = findPhotoById(photos, photoId);
  if (photo === null) {
    console.log("Could not find that photo.");
    return;
  }
  displayPhotoInfo(photo, albums);
}

/**
 * Feature: Update the title and description of a photo
 * @returns {Promise<void>}
 */
async function featureUpdatePhotoDetails() {
  const photos = await loadPhotos();
  const photoId = Number(promptSync("Photo ID? "));
  if (isNaN(photoId)) {
    console.log("That's not a valid ID, try again.");
    return;
  }
  const photo = findPhotoById(photos, photoId);
  if (photo === null) {
    console.log("Could not find that photo.");
    return;
  }
  console.log("Press enter to keep the current value.");

  const newTitle = promptSync("Title [" + photo.title + "]: ");
  const newDescription = promptSync(
    "Description [" + photo.description + "]: "
  );

  if (newTitle !== "") {
    photo.title = newTitle;
  }
  if (newDescription !== "") {
    photo.description = newDescription;
  }
  await savePhotos(photos);
  console.log("Photo updated!");
}

/**
 * Feature: Show a list of photos in a given album
 * @returns {Promise<void>}
 */
async function featureAlbumPhotoList() {
  const albums = await loadAlbums();
  const albumNameInput = promptSync("Album name? ").trim().toLowerCase();
  if (albumNameInput === "") {
    console.log("You need to enter an album name.");
    return;
  }
  const foundAlbumIds = [];
  for (let i = 0; i < albums.length; i++) {
    const a = albums[i];
    if (String(a.name).toLowerCase() === albumNameInput) {
      foundAlbumIds.push(a.id);
    }
  }
  if (foundAlbumIds.length === 0) {
    console.log("No album matched that name.");
    return;
  }
  const photos = await loadPhotos();
  console.log("filename,resolution,tags");
  for (let i = 0; i < photos.length; i++) {
    const p = photos[i];
    let inAlbum = false;
    for (let j = 0; j < p.albums.length; j++) {
      const aid = p.albums[j];
      for (let k = 0; k < foundAlbumIds.length; k++) {
        if (aid === foundAlbumIds[k]) {
          inAlbum = true;
          break;
        }
      }
      if (inAlbum) {
        break;
      }
    }
    if (inAlbum) {
      const tagsJoined = p.tags.join(":");
      console.log(p.filename + "," + p.resolution + "," + tagsJoined);
    }
  }
}

/**
 * Feature: Add a tag to a photo
 * @returns {Promise<void>}
 */
async function featureTagPhoto() {
  const photos = await loadPhotos();
  const photoId = Number(promptSync("What photo ID to tag? "));
  if (isNaN(photoId)) {
    console.log("That's not a valid ID, try again.");
    return;
  }
  const photo = findPhotoById(photos, photoId);
  if (photo === null) {
    console.log("Could not find that photo.");
    return;
  }

  const newTag = promptSync(
    "Add a tag (" + photo.tags.join(",") + "): "
  ).trim();
  if (newTag === "") {
    console.log("You did not type a tag.");
    return;
  }
  for (let i = 0; i < photo.tags.length; i++) {
    if (photo.tags[i] === newTag) {
      console.log("That tag already exists.");
      return;
    }
  }
  photo.tags.push(newTag);
  await savePhotos(photos);
  console.log("Tag added!");
}

/**
 * Show the main menu and handle user choices
 * @returns {Promise<void>}
 */
async function showMenu() {
  let exitRequested = false;
  while (!exitRequested) {
    console.log("");
    console.log("1. Find Photo");
    console.log("2. Update Photo Details");
    console.log("3. Album Photo List");
    console.log("4. Tag Photo");
    console.log("5. Exit");

    const selection = promptSync("Your selection: ");
    if (selection === "1") {
      try {
        await featureFindPhoto();
      } catch (error) {
        console.log("Error: " + error.message);
      }
    } else if (selection === "2") {
      try {
        await featureUpdatePhotoDetails();
      } catch (error) {
        console.log("Error: " + error.message);
      }
    } else if (selection === "3") {
      try {
        await featureAlbumPhotoList();
      } catch (error) {
        console.log("Error: " + error.message);
      }
    } else if (selection === "4") {
      try {
        await featureTagPhoto();
      } catch (error) {
        console.log("Error: " + error.message);
      }
    } else if (selection === "5") {
      console.log("Goodbye");
      exitRequested = true;
    } else {
      console.log("That option is not valid.");
    }
  }
}

showMenu();
