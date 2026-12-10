# Character model sources

DungeonRush uses derived meshes, bind poses, skin weights, armour combinations and a resized colour atlas. Source geometry units, joint layouts, texture coordinates and material colours have been adapted for the game. The following terms apply to the respective parts of the distributed meshes and atlas.

* Flare team (including Clint Bellanger and the artists in Flare's credits), HD Flare Art Sources. Hero and heroine are from revision `00d4ca3a20718345d9f8d8ebad865ce52da05be9`. Skeleton, Minotaur and Antlion Hatchling are from `8830c68b420b631e09a459e5b0bf87c0e068a558`. The Flare armour, cloth, bodies and their adaptations are available under CC BY-SA 3.0. Material maps include packed metal, leather and cloth, and Flare's chainmail diffuse. [HD sources and credits](https://github.com/flareteam/flare-game-art-src) · [Flare art credits](https://github.com/flareteam/flare-game/blob/master/CREDITS.txt) · [License](https://creativecommons.org/licenses/by-sa/3.0/)
* Wildfire Games, 0 A.D. Bull, horse, wolf, goat, hawk and crow meshes and skin textures from `61a3b9507d974084e6badb88a0826bd89a6d5b8b`. These assets and their converted forms are available under CC BY-SA 3.0. [Wildfire Games](https://wildfiregames.com/) · [Source](https://github.com/0ad/0ad/tree/61a3b9507d974084e6badb88a0826bd89a6d5b8b/binaries/data/mods/public/art) · [License](https://creativecommons.org/licenses/by-sa/3.0/)
* Rubberduck, Vampire Bat (animated). Reduced mesh, remapped skin and original bat paint. Source released under CC0. [Model](https://opengameart.org/content/vampire-bat-animated) · [CC0](https://creativecommons.org/publicdomain/zero/1.0/)
* Skorpio and Danimal, Tentacle Monster. Adapted mesh, proportions, orientation and original green texture for the crypt leech. Source and adaptation licensed under CC BY-SA 4.0. [Model](https://opengameart.org/content/tentacle-monster) · [License](https://creativecommons.org/licenses/by-sa/4.0/)

Six bodies, with their original diffuse paint, come from [OpenDungeons revision a9efe49](https://github.com/OpenDungeons/OpenDungeons/tree/a9efe49a6f0790f8b5f89a6cd93775b197ecab1c). The adapters change the bind pose, joints, weights, scale and atlas layout. Each adaptation and its corresponding atlas tiles are available under the indicated license.

* Defender (Paladin) — Konstantin Maystrenko, Anthony Myers and Danimal, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
* Dark Elf (Rogue) — Contmike and Danimal, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
* Adventurer (Hawkreeve) — Danimal, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
* Monk (Priest) — CDmir and hwoarangmy, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The original Monk textures are by CDmir, CC0.
* Cultist (Ashbinder) — Danimal, Dread Knight and Katarzyna Zalecka, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
* Wizard (Mage) — Skorpio, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).

Four other classes use complete 0 A.D. outfits from Wildfire Games. Vesperblade uses Boudicca’s armour and head, Snarewright uses the Han archer and rice hat, Galecarver uses the Celtic druid and mistletoe headdress, and Lumenweaver uses the Carthaginian priestess. `scripts/actors/antiquity.py` assembles the heads at their source attachment points, imports original garment and face textures, and passes the bind pose and weights to the common retargeter. These mesh and texture adaptations use [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). [Wildfire Games](https://wildfiregames.com/) · [0 A.D. source revision](https://github.com/0ad/0ad/tree/61a3b9507d974084e6badb88a0826bd89a6d5b8b/binaries/data/mods/public/art)

To rebuild, run `python scripts/actors/fetch.py`, `blender -b --disable-autoexec --python-exit-code 1 -P scripts/actors/bake.py`, `python scripts/actors/ogre-humanoids.py` and `python scripts/actors/atlas.py` from the repository root. The bakers use Blender 3.6.23, Python with Pillow and numpy, curl and 7-Zip. Run `node scripts/scene-bake/class-previews.mjs` to render the twelve class cards at a common scale.

Animation retargets ship in src/art/combat-motion.json (Kay Lousberg, KayKit Adventurers 1.0, CC0) and src/art/beast-motion.json (Wildfire Games, 0 A.D., CC BY-SA 3.0, revision 61a3b9507d974084e6badb88a0826bd89a6d5b8b). DungeonRush resamples local joint rotations and removes world travel for simulation-driven playback. Original project links and licenses appear above and in NOTICE.
