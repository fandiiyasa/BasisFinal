/**
 * Low-quality image placeholders (24px wide WebP, ~100–270 bytes each).
 * Shown as an inline background on the <img> until the real photo paints,
 * so low-opacity photo tiles never flash empty on slow connections.
 */
export const IMAGE_LQIP = {
  'barber-hero':
    'data:image/webp;base64,UklGRmIAAABXRUJQVlA4IFYAAABQAwCdASoYABAAPyV8tVGuJ6UisAgBwCSJZQAAetDUSqumAAD+7hw+cjNSN1VJRiKqvddUXppZ9XtxcRKrEjPcT+kT6RibYogzRJBl2oMMpVoT0aKAAA==',
  'service-beard':
    'data:image/webp;base64,UklGRpIAAABXRUJQVlA4IIYAAABwBACdASoYABAAPyV6tFGuJ6UisAgBwCSJQBUesYnb+/rjkbqKj1ysYd9wAAD+y+duLrAIVqD+eVKFenUf77LErcwLsqL1ozG6+zQ+ntzEC0DWPgtz960PG/ymko3dmLB/5/zkqY+M1i5/yMtFm00Zb6yN69u0q8rfrcPAAHuvAFM8wBOcAA==',
  'service-coloring':
    'data:image/webp;base64,UklGRgIBAABXRUJQVlA4IPYAAAAQBwCdASoYACQAPyV+tVMuKCSiqqwBwCSJZACnR+4nRTQAqutQjjzs440amm1Jd73fWetpfGnwkBUdOEq1sLIUAAD+MZgMoOR5GF5lQI8xcJD9gPSoB1QE1+BmI8jMP149o8v/zpRINzg6NZMHBtF243ortzOMxZOpza+appqkxd81PwcSSI/oNw/aHJfdGbnjk2kemioJQNu0xsmLCXASyVDhjPIXFQBw8Kr2M2TrlincZqrTbE1d6C+GRgBBwVEvVbz8n3xkG1fxjEIHL8C82y+d7puM4cDF95153uia3ecqJvDg5Trkz73wiMnU+F3bXgmAAAA=',
  'service-haircut':
    'data:image/webp;base64,UklGRpoAAABXRUJQVlA4II4AAAAwBACdASoYABAAPyV6tFGuJ6UisAgBwCSJYwAAXKEyEE40JL41L5sdfgAA/tzrHUt/9Ott/7MSkpGxHRf0avQFanzw6NMTq9uGjFnEImu7AJwnl6+7nPv9oEUtsy8Su+IsVLIhobd0M296B++L3sM6EjO044Ry4tf5+4i7/lOZDyH0UFxC4aQ6+2fXTAYA',
  'service-styling':
    'data:image/webp;base64,UklGRvQAAABXRUJQVlA4IOgAAADwBgCdASoYACQAPyWAt1IuKCWiqqwBwCSJZQDDGVk/+ActDew9RkayfoQGO/B7WyS/ob2+t4hNySjSTB/ZgvvAAP7b01o/Wy3N3CN2VMf0h3iJ00Urosyz3NPN8SlJ+O9tE/6gE0F/hUmR3T+C4yfAdXaPcwbumxKst6q7M53b+wGRql0AKGx9OdTfMRzQVluriJeQWjuaW37BTXx9PLRKuz9vVOAnZzPrDljwAqLWmUWpbYenj7FACmoztj/g4W9b+7k314KlVGz0iWToTpX2l7NY/2hu6HAWfvAUBFaHhQMbrhDAAAAA',
  'shop-interior':
    'data:image/webp;base64,UklGRrIAAABXRUJQVlA4IKYAAACwBACdASoYABAAPyV6tFGuJ6UisAgBwCSJQBOmUAXrVnQYiyDl0v/VA4+g2gtgAP7dsP2GzlSUGrCr7NDS7xH9RW4WJ6BzJsn+/0DkGvX2tCRYhtWb68wq2cWnRUGexbkiOLRf3XgbLnc8MZPX1A/G5Ere7fOTduoeLI7On6ZTdss0X8VHONCh10BCzPJj9MgUD29f5uWKqRDx5qWIJoSbLcWLk2AA',
  tools:
    'data:image/webp;base64,UklGRnYAAABXRUJQVlA4IGoAAAAQBACdASoYABAAPyV6tFGuJ6UisAgBwCSJQBOmUABlf4Gmwlf55pLrAAD+wbeR8j0NQcCly8usf5cENl2pvRxoLQi3RfsAsCG7dkU6EipR/Za38pejxWapNVRdJAPvAMezvAMxlc+pZ9AA',
};

export function lqipFor(basePath) {
  const key = basePath.split('/').pop();
  return IMAGE_LQIP[key] || '';
}
