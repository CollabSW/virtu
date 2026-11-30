# Biology content seed

The seed creates El Reino Animal and its three lessons, quizzes, 15 questions and 24 flashcards in the Virtu API. The existing Genotipo term is preserved. Coordinate a single apply run with the team.

Set the credentials of the authorized account in the shell before running the command. Set `VIRTU_API_URL` to override the default `https://backend-virtu.onrender.com/api`.

```bash
export VIRTU_SEED_USERNAME=profesor1
read -rs 'VIRTU_SEED_PASSWORD?Virtu password: ' # zsh on macOS
export VIRTU_SEED_PASSWORD
npm run seed:biologia
# After reviewing the plan:
npm run seed:biologia -- --apply
unset VIRTU_SEED_PASSWORD
```

In Bash replace the `read` line with `read -rsp 'Virtu password: ' VIRTU_SEED_PASSWORD`.

```powershell
$env:VIRTU_SEED_USERNAME = 'profesor1'
$credential = Get-Credential -UserName $env:VIRTU_SEED_USERNAME -Message 'Virtu seed account'
$env:VIRTU_SEED_PASSWORD = $credential.GetNetworkCredential().Password
npm run seed:biologia
# After reviewing the plan:
npm run seed:biologia -- --apply
Remove-Item Env:VIRTU_SEED_PASSWORD
```

The dry run authenticates and reads the subject and glossary. Apply mode matches unit and lesson titles and glossary concepts after trimming, folding case and removing accents. It only adds questions for a quiz created during that run.

A failed POST stops the process and prints the IDs received so far. Check whether the last request committed before retrying. A quiz that was only partially populated will be skipped on the next run because the read API exposes its ID but does not list its questions. Coordinate with the backend team to inspect and recover that quiz before rerunning. If the team confirms a newly seeded lesson can be safely discarded, the documented endpoint is `DELETE /admin/lecciones/{id}`. Keep any existing classroom records.

After apply, repeat the dry run and verify the three quizzes and the glossary in Swagger. As of the Sprint 1 check, Swagger does not provide a schema for the admin endpoints' 201 response bodies. If a response does not contain a recognizable ID, the script stops for inspection.
