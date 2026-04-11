# Santa Game Assets

Place the Santa images in this folder with the following names:

## Required Files

1. **santa-standing.png** - Santa standing with gift (used at start node and during planning)
2. **santa-walking.png** - Santa walking with gift (used during delivery animation)

## Image Specifications

- **Recommended size**: 200x250 pixels (will be scaled down in game)
- **Format**: PNG with transparent background
- **Orientation**: Santa should face RIGHT in both images (the code will flip horizontally when moving left)

## How the images are used

| Game State | Image Used | Animation |
|------------|------------|-----------|
| Start node (Santa hasn't moved) | santa-standing.png | Static |
| Planning (selecting route) | santa-standing.png | Gentle bobbing |
| Delivering gifts | santa-walking.png | Bouncing + sparkles + dust |

## Notes

- Images are displayed at approximately 70x85 pixels in the game
- The walking Santa will be flipped horizontally when moving left
- During delivery, Santa bounces more actively and has particle effects

