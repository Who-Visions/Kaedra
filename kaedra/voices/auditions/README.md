# Kaedra voice auditions, manifest

The ten audition MP3s below exist in Dave's local checkout but are not in
this repository. They total about 972 KB, and the connector route available
here pushes UTF-8 text only, so the audio cannot ride along with a text
snapshot. This manifest is the traceable record until the files get a binary
route (a normal `git push` from an authenticated clone, or release assets).

Nothing here is lost if the local copies go away. The voice specs that
produced them are already committed in `../kaedra.json` and
`../kaedra-remix.json`, including the candidate catalog ids
(`vd3_qvd_03766`, `vd3_qvd_04433`, `qvd_03476`, `vd3_qvd_04055`), speeds,
and the sample text, so the auditions can be re-rendered from those files.

| File | Bytes | SHA-256 |
|---|---:|---|
| `muse-voice-kaedra-qvd_03476.mp3` | 107,646 | `307ca36c69464c82b30c15309990f9e6c992dda4fa22c4e7b76764153241652e` |
| `muse-voice-kaedra-remix-1-vd3_qvd_03766.mp3` | 84,990 | `cb446f8b089e7872a4015e3e05ecf069b21d29c6a3acbbc5b1b1d0ed7919050f` |
| `muse-voice-kaedra-remix-1-vd3_qvd_04055.mp3` | 101,886 | `163fa6d4ec70ae132eb13ca5043df8aff5cd70e908bb9bd01217873aa2c5d92a` |
| `muse-voice-kaedra-remix-1-vd3_qvd_04433.mp3` | 108,798 | `2a457a8f0a8c8cdb0040a5474e2013d49447a37f481a82d9bfebe5920f83a894` |
| `muse-voice-kaedra-remix-2-vd3_qvd_03766.mp3` | 81,150 | `d4b38733bac93df41710b2c7235ed7c1e63c2d0b814574297a748e9c1fc3439b` |
| `muse-voice-kaedra-remix-2-vd3_qvd_04055.mp3` | 94,590 | `2ab9ad6fd9f1f77cf4f1fdc2defe2d0cba9b4ff8a8c5d0ed28bcddb91cccf482` |
| `muse-voice-kaedra-remix-2-vd3_qvd_04433.mp3` | 102,654 | `63595558954a34e10d563512dd44c65fd15a9b02e1003bc8735977ccf2765fbb` |
| `muse-voice-kaedra-vd3_qvd_03766.mp3` | 84,990 | `364661dd0b69700f8ed245954bc05fe0ae6e9e7845039ab9bfbcbdd457d1e52c` |
| `muse-voice-kaedra-vd3_qvd_04055.mp3` | 106,878 | `d5a6fce5615c6b7f039ee0451d65f14d24bf39ffb7e93c34dc1c0a868c302221` |
| `muse-voice-kaedra-vd3_qvd_04433.mp3` | 100,350 | `02f56dbae5693ebb3dec4ecf4c60b925efce6e4f92093c36e7cbd3844715532f` |

Recorded Dec 18, 2026, during the uncommits sweep. That sweep also found
that every other local change was already on `main`: the checkout sat seven
commits behind, so its 96 modified or deleted files and 20 untracked text files read
as new work when they were the Muse Native migration merged in PR #16,
plus PR #17 removing `kaedra/core/google_tools.py`.
