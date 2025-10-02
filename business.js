const persistence = require('./persistence')

/**
 * Find a photo by ID with user access control
 * @param {number} id - The ID of the photo
 * @param {Object} user - The current user
 * @returns {Promise<Object|null>} The photo object if authorized, otherwise null
 */
async function findPhotoByIdBusiness(id, user) {
    let photo = await persistence.findPhotoById(id)
    if (photo && (photo.owner === user.id || user.isAdmin)) {
        return photo
    }
    return null
}

/**
 * Update photo details with access control
 * @param {number} id - The ID of the photo
 * @param {Object} newDetails - The new details
 * @param {Object} user - The current user
 * @returns {Promise<Object|null>} Updated photo if authorized, otherwise null
 */
async function updatePhotoDetailsBusiness(id, newDetails, user) {
    let photo = await persistence.findPhotoById(id)
    if (photo && (photo.owner === user.id || user.isAdmin)) {
        return await persistence.updatePhotoDetails(id, newDetails)
    }
    return null
}

/**
 * Find an album by name
 * @param {string} name - The album name
 * @returns {Promise<Object|null>} The album object or null
 */
async function findAlbumByNameBusiness(name) {
    let album = await persistence.findAlbumByName(name)
    return album
}

module.exports = {
    findPhotoByIdBusiness,
    updatePhotoDetailsBusiness,
    findAlbumByNameBusiness
}
