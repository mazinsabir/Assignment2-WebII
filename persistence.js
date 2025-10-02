const fs = require('fs').promises

async function loadPhotosFromJson() {
    let raw = await fs.readFile('photos.json', 'utf8')
    return JSON.parse(raw)
}

async function savePhotosToJson(photos) {
    let json = JSON.stringify(photos, null, 4)
    await fs.writeFile('photos.json', json, 'utf8')
}

async function loadAlbumsFromJson() {
    let raw = await fs.readFile('albums.json', 'utf8')
    return JSON.parse(raw)
}

async function findPhotoById(id) {
    let photos = await loadPhotosFromJson()
    for (let i = 0; i < photos.length; i++) {
        if (photos[i].id === id) {
            return photos[i]
        }
    }
    return null
}

async function updatePhotoDetails(id, newDetails) {
    let photos = await loadPhotosFromJson()
    for (let i = 0; i < photos.length; i++) {
        if (photos[i].id === id) {
            for (let key in newDetails) {
                photos[i][key] = newDetails[key]
            }
            await savePhotosToJson(photos)
            return photos[i]
        }
    }
    return null
}

/**
 * Find album by name and return its details + photos inside
 * @param {string} name - Album name
 * @returns {Promise<Object|null>} Album with photo list
 */
async function findAlbumByName(name) {
    let albums = await loadAlbumsFromJson()
    let photos = await loadPhotosFromJson()

    // First, find album object by name
    let album = null
    for (let i = 0; i < albums.length; i++) {
        if (albums[i].name.toLowerCase() === name.toLowerCase()) {
            album = albums[i]
            break
        }
    }

    if (!album) {
        return null
    }

    // Collect all photos that belong to this album
    let albumPhotos = []
    for (let i = 0; i < photos.length; i++) {
        let photoAlbums = photos[i].albums
        for (let j = 0; j < photoAlbums.length; j++) {
            if (photoAlbums[j] === album.id) {
                albumPhotos.push(photos[i])
                break
            }
        }
    }

    album.photos = albumPhotos
    return album
}

module.exports = {
    loadPhotosFromJson,
    savePhotosToJson,
    loadAlbumsFromJson,
    findPhotoById,
    updatePhotoDetails,
    findAlbumByName
}
