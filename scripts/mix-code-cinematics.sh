#!/usr/bin/env bash
# LA BANDE-SON DES CINÉMATIQUES DE « CODE AVEC PIO ».
#
# Refait le son de `public/videos/code/*.mp4` sans toucher à l'image : la voix
# de Pio (`public/voix-code/cine.*.mp3`), la musique et les bruitages
# (`docs/module-code-assets/audio/`). À relancer quand une phrase de
# cinématique est refaite.
#
#   bash scripts/mix-code-cinematics.sh
#
# TROIS RÈGLES, payées chacune par un défaut entendu :
# - LA MUSIQUE SE BAISSE SOUS LA VOIX (`sidechaincompress`). La piste de voix
#   est d'abord allongée à la durée de la vidéo (`apad=whole_dur`) : sans cela
#   ce filtre s'arrête avec la voix, et la vidéo finit sans son.
# - UN BRUITAGE NE TOMBE PAS SUR UN MOT : il part avant ou après la phrase.
# - LE SON ENTRE ET SORT EN FONDU, et finit avant la dernière image.
set -euo pipefail
cd "$(dirname "$0")/.."

V=public/voix-code
O=public/videos/code
S=docs/module-code-assets/audio
BIP=public/sounds/code/bip.mp3
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

DUCK="sidechaincompress=threshold=0.015:ratio=7:attack=15:release=500:makeup=1"
END="volume=0.78,afade=t=in:st=0:d=0.12,alimiter=limit=0.89:level=disabled"
ENC=(-c:v copy -c:a aac -b:a 128k -ar 44100 -movflags +faststart)

# « L'étoile tombée » : trois phrases, une par plan de cinq secondes.
ffmpeg -v error -y -i $O/decouverte.mp4 -i $S/musique-decouverte.mp3 \
  -i $V/cine.decouverte.1.mp3 -i $V/cine.decouverte.2.mp3 -i $V/cine.decouverte.3.mp3 \
  -i $S/bruit-etoile.mp3 -i $BIP -filter_complex "
  [1:a]volume=0.42,afade=t=in:st=0:d=0.6,afade=t=out:st=12.7:d=2.1:curve=qsin[m];
  [2:a]adelay=700:all=1[n1];[3:a]adelay=5300:all=1[n2];[4:a]adelay=10500:all=1[n3];
  [n1][n2][n3]amix=inputs=3:normalize=0:duration=longest,volume=1.7,apad=whole_dur=15.12,asplit=2[vo][vsc];
  [5:a]adelay=1100:all=1,volume=0.5[s1];[6:a]adelay=14000:all=1,volume=0.3[s2];
  [s1][s2]amix=inputs=2:normalize=0:duration=longest[sx];
  [m][sx]amix=inputs=2:normalize=0:duration=longest[bed];
  [bed][vsc]${DUCK}[bd];
  [bd][vo]amix=inputs=2:normalize=0:duration=longest,${END}[a]" \
  -map 0:v -map "[a]" -t 15.12 "${ENC[@]}" "$TMP/decouverte.mp4"

# « La première pile » : le réveil de Bitou sonne APRÈS la phrase.
ffmpeg -v error -y -i $O/premiere-pile.mp4 -i $S/musique-reparation.mp3 \
  -i $V/cine.pile.1.mp3 -i $S/bruit-reveil.mp3 -filter_complex "
  [1:a]volume=0.42,afade=t=in:st=0:d=0.6,afade=t=out:st=4.2:d=2.0:curve=qsin[m];
  [2:a]adelay=350:all=1,volume=1.7,apad=whole_dur=6.5,asplit=2[vo][vsc];
  [3:a]adelay=3350:all=1,volume=0.36,afade=t=out:st=5.4:d=1.0[sx];
  [m][sx]amix=inputs=2:normalize=0:duration=longest[bed];
  [bed][vsc]${DUCK}[bd];
  [bd][vo]amix=inputs=2:normalize=0:duration=longest,${END}[a]" \
  -map 0:v -map "[a]" -t 6.5 "${ENC[@]}" "$TMP/premiere-pile.mp4"

# « Debout ! » : la clé d'abord (Pio serre le boulon), la phrase, puis le bip de Bitou.
ffmpeg -v error -y -i $O/debout.mp4 -i $S/musique-reparation.mp3 \
  -i $V/cine.debout.1.mp3 -i $S/bruit-cle.mp3 -i $BIP -filter_complex "
  [1:a]volume=0.42,afade=t=in:st=0:d=0.6,afade=t=out:st=4.2:d=2.0:curve=qsin[m];
  [2:a]adelay=950:all=1,volume=1.7,apad=whole_dur=6.5,asplit=2[vo][vsc];
  [3:a]adelay=50:all=1,volume=0.25[s1];[4:a]adelay=3950:all=1,volume=0.45[s2];
  [s1][s2]amix=inputs=2:normalize=0:duration=longest[sx];
  [m][sx]amix=inputs=2:normalize=0:duration=longest[bed];
  [bed][vsc]${DUCK}[bd];
  [bd][vo]amix=inputs=2:normalize=0:duration=longest,${END}[a]" \
  -map 0:v -map "[a]" -t 6.5 "${ENC[@]}" "$TMP/debout.mp4"

# « Le bras retrouvé » : la clé, la phrase, puis le bip de Bitou qui lève son bras.
ffmpeg -v error -y -i $O/bras.mp4 -i $S/musique-reparation.mp3 \
  -i $V/cine.bras.1.mp3 -i $S/bruit-cle.mp3 -i $BIP -filter_complex "
  [1:a]volume=0.42,afade=t=in:st=0:d=0.6,afade=t=out:st=4.2:d=2.0:curve=qsin[m];
  [2:a]adelay=600:all=1,volume=1.7,apad=whole_dur=6.5,asplit=2[vo][vsc];
  [3:a]adelay=50:all=1,volume=0.25[s1];[4:a]adelay=4600:all=1,volume=0.45[s2];
  [s1][s2]amix=inputs=2:normalize=0:duration=longest[sx];
  [m][sx]amix=inputs=2:normalize=0:duration=longest[bed];
  [bed][vsc]${DUCK}[bd];
  [bd][vo]amix=inputs=2:normalize=0:duration=longest,${END}[a]" \
  -map 0:v -map "[a]" -t 6.5 "${ENC[@]}" "$TMP/bras.mp4"

# « Plus une bosse » : les coups de marteau (la clé), la phrase, puis le plouf (bip) quand Bitou plonge.
ffmpeg -v error -y -i $O/bosse.mp4 -i $S/musique-reparation.mp3 \
  -i $V/cine.bosse.1.mp3 -i $S/bruit-cle.mp3 -i $BIP -filter_complex "
  [1:a]volume=0.42,afade=t=in:st=0:d=0.6,afade=t=out:st=4.2:d=2.0:curve=qsin[m];
  [2:a]adelay=500:all=1,volume=1.7,apad=whole_dur=6.5,asplit=2[vo][vsc];
  [3:a]adelay=50:all=1,volume=0.25[s1];[4:a]adelay=4700:all=1,volume=0.45[s2];
  [s1][s2]amix=inputs=2:normalize=0:duration=longest[sx];
  [m][sx]amix=inputs=2:normalize=0:duration=longest[bed];
  [bed][vsc]${DUCK}[bd];
  [bd][vo]amix=inputs=2:normalize=0:duration=longest,${END}[a]" \
  -map 0:v -map "[a]" -t 6.5 "${ENC[@]}" "$TMP/bosse.mp4"

# « Les couleurs » : le pinceau (la clé), la phrase, puis le bip des capteurs qui s'allument.
ffmpeg -v error -y -i $O/couleurs.mp4 -i $S/musique-reparation.mp3 \
  -i $V/cine.couleurs.1.mp3 -i $S/bruit-reveil.mp3 -i $BIP -filter_complex "
  [1:a]volume=0.42,afade=t=in:st=0:d=0.6,afade=t=out:st=4.2:d=2.0:curve=qsin[m];
  [2:a]adelay=400:all=1,volume=1.7,apad=whole_dur=6.5,asplit=2[vo][vsc];
  [3:a]adelay=4300:all=1,volume=0.3,afade=t=out:st=5.6:d=0.8[s1];[4:a]adelay=5200:all=1,volume=0.4[s2];
  [s1][s2]amix=inputs=2:normalize=0:duration=longest[sx];
  [m][sx]amix=inputs=2:normalize=0:duration=longest[bed];
  [bed][vsc]${DUCK}[bd];
  [bd][vo]amix=inputs=2:normalize=0:duration=longest,${END}[a]" \
  -map 0:v -map "[a]" -t 6.5 "${ENC[@]}" "$TMP/couleurs.mp4"

# « Prêt à décoller » : la clé sur les propulseurs, la phrase, puis le réveil (le souffle) au décollage.
ffmpeg -v error -y -i $O/decollage.mp4 -i $S/musique-reparation.mp3 \
  -i $V/cine.decollage.1.mp3 -i $S/bruit-cle.mp3 -i $S/bruit-reveil.mp3 -filter_complex "
  [1:a]volume=0.42,afade=t=in:st=0:d=0.6,afade=t=out:st=4.2:d=2.0:curve=qsin[m];
  [2:a]adelay=500:all=1,volume=1.7,apad=whole_dur=6.5,asplit=2[vo][vsc];
  [3:a]adelay=50:all=1,volume=0.25[s1];[4:a]adelay=3600:all=1,volume=0.35,afade=t=out:st=5.6:d=0.8[s2];
  [s1][s2]amix=inputs=2:normalize=0:duration=longest[sx];
  [m][sx]amix=inputs=2:normalize=0:duration=longest[bed];
  [bed][vsc]${DUCK}[bd];
  [bd][vo]amix=inputs=2:normalize=0:duration=longest,${END}[a]" \
  -map 0:v -map "[a]" -t 6.5 "${ENC[@]}" "$TMP/decollage.mp4"

# « Le cœur d'étoile » : la phrase (4 s), puis le carillon de l'étoile quand le cœur se rallume.
ffmpeg -v error -y -i $O/coeur.mp4 -i $S/musique-reparation.mp3 \
  -i $V/cine.coeur.1.mp3 -i $S/bruit-etoile.mp3 -filter_complex "
  [1:a]volume=0.42,afade=t=in:st=0:d=0.6,afade=t=out:st=4.2:d=2.0:curve=qsin[m];
  [2:a]adelay=400:all=1,volume=1.7,apad=whole_dur=6.5,asplit=2[vo][vsc];
  [3:a]adelay=4550:all=1,volume=0.45,afade=t=out:st=5.8:d=0.6[sx];
  [m][sx]amix=inputs=2:normalize=0:duration=longest[bed];
  [bed][vsc]${DUCK}[bd];
  [bd][vo]amix=inputs=2:normalize=0:duration=longest,${END}[a]" \
  -map 0:v -map "[a]" -t 6.5 "${ENC[@]}" "$TMP/coeur.mp4"

for name in decouverte premiere-pile debout bras bosse couleurs decollage coeur; do
  cp "$TMP/$name.mp4" "$O/$name.mp4"
  audio=$(ffprobe -v error -select_streams a:0 -show_entries stream=duration -of csv=p=0 "$O/$name.mp4")
  video=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$O/$name.mp4")
  echo "$name : son $audio s, image $video s"
done
