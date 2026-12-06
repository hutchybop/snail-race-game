import { getCourseSlug } from "./track-keys";

function createCourseMusic(slug) {
  return {
    key: `course-music:${slug}`,
    path: `/assets/race/music/${slug}.mp3`,
  };
}

const COURSE_MUSIC_BY_SLUG = {
  "sunbaked-patio-sprint": createCourseMusic("sunbaked-patio-sprint"),
  "clover-meadow-dash": createCourseMusic("clover-meadow-dash"),
  "mossy-garden-switchbacks": createCourseMusic("mossy-garden-switchbacks"),
  "damp-compost-circuit": createCourseMusic("damp-compost-circuit"),
  "swamp-hollow-bog": createCourseMusic("swamp-hollow-bog"),
  "terracotta-hairpin-loop": createCourseMusic("terracotta-hairpin-loop"),
};

export function getCourseMusicForPayload(payload) {
  const slug = getCourseSlug(payload?.course);
  if (!slug) return null;
  return COURSE_MUSIC_BY_SLUG[slug] || null;
}
