/**
 * @param {string} baseUrl
 * @param {string} transformation e.g. f_auto,q_auto:best,w_800,c_fill,g_auto
 */
export function cloudinaryImageUrl(baseUrl, transformation) {
  if (!baseUrl || typeof baseUrl !== "string") return baseUrl;
  if (!baseUrl.includes("/upload/")) return baseUrl;
  const safe = transformation.replace(/^\/+|\/+$/g, "");
  return baseUrl.replace("/upload/", `/upload/${safe}/`);
}

export function cloudinaryVideoThumbnail(videoUrl) {
  if (!videoUrl || typeof videoUrl !== "string") return videoUrl;
  return videoUrl
    .replace(
      "/video/upload/",
      "/video/upload/so_0,w_800,h_450,c_fill,f_jpg,q_auto/"
    )
    .replace(/\.(mp4|mov|avi|mkv|webm)$/i, ".jpg");
}

export function cloudinaryVideoStream(videoUrl) {
  if (!videoUrl || typeof videoUrl !== "string") return videoUrl;
  return videoUrl.replace(
    "/video/upload/",
    "/video/upload/f_auto,q_auto,vc_auto/"
  );
}
