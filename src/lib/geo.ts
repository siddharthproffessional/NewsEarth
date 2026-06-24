import * as THREE from "three";

/**
 * Convert latitude/longitude (degrees) into a 3D position on a sphere of the
 * given radius. Uses the standard equirectangular -> sphere mapping that lines
 * up with the earth textures used by the Globe component.
 */
export function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);

  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);

  return new THREE.Vector3(x, y, z);
}

/** Tuple form, handy when you don't want a THREE import in a component. */
export function latLngToTuple(
  lat: number,
  lng: number,
  radius: number
): [number, number, number] {
  const v = latLngToVector3(lat, lng, radius);
  return [v.x, v.y, v.z];
}
