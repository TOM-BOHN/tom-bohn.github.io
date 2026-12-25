#!/usr/bin/env bash
# Tracking issues for the promotion, link-check and live-check workflows (.github/workflows/).
#
#   tracking-issue.sh open  "<title>" <body-file>  comment on the open issue with this title, or create it
#   tracking-issue.sh close "<title>" "<comment>"  comment on it and close it, if one is open
set -euo pipefail

action=$1
title=$2
existing=$(gh issue list --state open --json number,title \
  --jq ".[] | select(.title == \"$title\") | .number" | head -n1)

case $action in
  open)
    if [ -n "$existing" ]; then
      gh issue comment "$existing" --body-file "$3"
    else
      gh issue create --title "$title" --body-file "$3" --label bug
    fi
    ;;
  close)
    if [ -n "$existing" ]; then
      gh issue comment "$existing" --body "$3"
      gh issue close "$existing"
    fi
    ;;
  *)
    echo "usage: $0 open|close <title> <body-file|comment>" >&2
    exit 2
    ;;
esac
