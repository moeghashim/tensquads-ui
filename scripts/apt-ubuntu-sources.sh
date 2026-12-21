#!/bin/sh
# Keep only Ubuntu's own apt sources, so that `playwright install --with-deps` cannot fail
# on a vendor source it does not use (for example packages.microsoft.com).
#
# Usage: sudo sh scripts/apt-ubuntu-sources.sh [apt-dir]   (apt-dir defaults to /etc/apt)
#
# A source file is kept when every active entry in it points to Ubuntu: an *.ubuntu.com archive,
# security or ports host, or a `mirror+file:` list under /etc/apt whose entries are all such hosts.
# A file whose entries all point elsewhere is renamed to `<name>.disabled`, which apt ignores silently.
# A file with no active entry stays as it is. The script fails when a file mixes Ubuntu and other
# sources, or when no Ubuntu source is left.
set -eu

apt_dir="${1:-/etc/apt}"
ubuntu_host='^https?://([a-z0-9-]+\.)*(archive|security|ports)\.ubuntu\.com(/|$)'

# Prints the URI of each active entry in a one-line-style file (sources.list, *.list).
list_uris() {
	awk '
		{ sub(/#.*/, "") }
		$1 == "deb" || $1 == "deb-src" {
			line = $0
			sub(/^[ \t]*deb(-src)?[ \t]+/, "", line)
			if (substr(line, 1, 1) == "[") line = substr(line, index(line, "]") + 1)
			split(line, field, " ")
			print field[1]
		}
	' "$1"
}

# Prints the URIs of each enabled stanza in a deb822 file (*.sources).
deb822_uris() {
	awk '
		BEGIN { RS = ""; FS = "\n" }
		{
			enabled = 1; uris = ""; in_uris = 0
			for (i = 1; i <= NF; i++) {
				l = $i
				if (l ~ /^#/) continue
				if (l ~ /^[ \t]/) { if (in_uris) uris = uris " " l; continue }
				in_uris = 0
				low = tolower(l)
				if (low ~ /^enabled:[ \t]*no[ \t]*$/) enabled = 0
				if (low ~ /^uris:/) { sub(/^[^:]*:/, "", l); uris = uris " " l; in_uris = 1 }
			}
			if (!enabled) next
			n = split(uris, u, " ")
			for (j = 1; j <= n; j++) print u[j]
		}
	' "$1"
}

# True when a mirror list under /etc/apt has at least one entry and every entry is an Ubuntu host.
ubuntu_mirror_list() {
	case "$1" in
	/etc/apt/*) mirror_file="$apt_dir/${1#/etc/apt/}" ;;
	*) return 1 ;;
	esac
	[ -f "$mirror_file" ] || return 1
	mirrors=$(awk '{ sub(/#.*/, "") } NF { print $1 }' "$mirror_file")
	[ -n "$mirrors" ] || return 1
	for mirror in $mirrors; do
		printf '%s\n' "$mirror" | grep -Eq "$ubuntu_host" || return 1
	done
}

ubuntu_uri() {
	case "$1" in
	mirror+file:*) ubuntu_mirror_list "${1#mirror+file:}" ;;
	*) printf '%s\n' "$1" | grep -Eq "$ubuntu_host" ;;
	esac
}

# Check for mixed files and missing Ubuntu sources before renaming any files.
kept=""
turn_off=""
for file in "$apt_dir/sources.list" "$apt_dir"/sources.list.d/*.list "$apt_dir"/sources.list.d/*.sources; do
	[ -f "$file" ] || continue
	case "$file" in
	*.sources) uris=$(deb822_uris "$file") ;;
	*) uris=$(list_uris "$file") ;;
	esac
	if [ -z "$uris" ]; then
		echo "No active entry, left as is: $file"
		continue
	fi
	ubuntu=0
	other=0
	for uri in $uris; do
		if ubuntu_uri "$uri"; then ubuntu=$((ubuntu + 1)); else other=$((other + 1)); fi
	done
	uris=$(echo $uris)
	if [ "$ubuntu" -gt 0 ] && [ "$other" -gt 0 ]; then
		echo "::error::$file mixes Ubuntu and other apt sources ($uris); this step does not edit part of a file." >&2
		exit 1
	fi
	if [ "$ubuntu" -gt 0 ]; then
		echo "Kept: $file ($uris)"
		kept="$kept $file"
	else
		echo "Turning off: $file ($uris)"
		turn_off="$turn_off $file"
	fi
done

if [ -z "$kept" ]; then
	echo "::error::No Ubuntu apt source would be left in $apt_dir; playwright install --with-deps cannot get its packages." >&2
	exit 1
fi
for file in $turn_off; do
	mv "$file" "$file.disabled"
	echo "Turned off: $file -> $file.disabled"
done
echo "Kept $(echo $kept | wc -w | tr -d ' ') Ubuntu source file(s); turned off $(echo $turn_off | wc -w | tr -d ' ') other source file(s)."
