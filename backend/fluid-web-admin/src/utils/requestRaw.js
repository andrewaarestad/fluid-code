// Duplicates request.js, minus response checking and processing.
// Raw endpoint returns data only, not response object

/**
 * Requests a URL, returning a promise
 *
 * @param  {string} url       The URL we want to request
 * @param  {object} [options] The options we want to pass to "fetch"
 *
 * @return {object}           The response data
 */
export function requestRaw(url, options) {
    return fetch(url, options);
}
