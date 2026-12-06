The sandbox -> main promotion PR could not be created or updated
automatically in [this workflow run]($RUN_URL).

$HINT<details><summary>Error output</summary>

```
$PROMOTION_ERROR
```

</details>

You can also create the PR manually in the meantime:

```
gh pr create --base main --head sandbox --title "Promote sandbox to main"
```
