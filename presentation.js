const business = require('./business')
const prompt = require('prompt-sync')()

function getCurrentUser() {
    return { id: 2, username: "fatima", isAdmin: false }
}

async function handleFindPhoto() {
    let getId = prompt("Photo ID? ")
    let user = getCurrentUser()
    let photo = await business.findPhotoByIdBusiness(parseInt(getId), user)

    if (photo) {
        console.log("Photo ID? " + photo.id)
        console.log("Filename: " + photo.filename)
        console.log(" Title: " + photo.title)
        console.log("  Date: " + formatDate(photo.date))
        console.log("Albums: " + joinArray(photo.albums))
        console.log("  Tags: " + joinArray(photo.tags))
    } else {
        console.log("You do not have access to this photo or it does not exist.")
    }
}

async function handleUpdatePhoto() {
    let getId = prompt("Enter photo ID to update: ")
    let user = getCurrentUser()
    let newTitle = prompt("Enter new title: ")
    let updated = await business.updatePhotoDetailsBusiness(parseInt(getId), { title: newTitle }, user)

    if (updated) {
        console.log("Photo updated successfully.")
        console.log("Photo ID? " + updated.id)
        console.log("Filename: " + updated.filename)
        console.log(" Title: " + updated.title)
        console.log("  Date: " + formatDate(updated.date))
        console.log("Albums: " + joinArray(updated.albums))
        console.log("  Tags: " + joinArray(updated.tags))
    } else {
        console.log("You cannot update this photo.")
    }
}

async function handleFindAlbum() {
    let albumName = prompt("What is the name of the album? ")
    let album = await business.findAlbumByNameBusiness(albumName)

    if (album && album.photos && album.photos.length > 0) {
        console.log("filename,resolution,tags")
        for (let i = 0; i < album.photos.length; i++) {
            let p = album.photos[i]
            let tags = ""
            for (let j = 0; j < p.tags.length; j++) {
                tags += p.tags[j]
                if (j < p.tags.length - 1) {
                    tags += ":"
                }
            }
            console.log(p.filename + "," + p.resolution + "," + tags)
        }
    } else {
        console.log("Album not found or has no photos.")
    }
}

function formatDate(dateString) {
    let date = new Date(dateString)
    let options = { year: 'numeric', month: 'long', day: 'numeric' }
    return date.toLocaleDateString('en-US', options)
}

function joinArray(arr) {
    let result = ""
    for (let i = 0; i < arr.length; i++) {
        result += arr[i]
        if (i < arr.length - 1) {
            result += ", "
        }
    }
    return result
}

async function mainMenu() {
    console.log("1. Find Photo by ID")
    console.log("2. Update Photo Details")
    console.log("3. Find Album by Name")
    let choice = prompt("Enter choice: ")

    if (choice === "1") {
        await handleFindPhoto()
    } else if (choice === "2") {
        await handleUpdatePhoto()
    } else if (choice === "3") {
        await handleFindAlbum()
    } else {
        console.log("Invalid choice")
    }
}

mainMenu()
