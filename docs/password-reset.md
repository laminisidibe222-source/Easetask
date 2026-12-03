# Réinitialisation du mot de passe (EaseTask)

Parcours « mot de passe oublié » par e-mail, sans annuaire clients et sans
session qui survit à un changement de mot de passe.

## Ce que voit l'utilisateur

1. `/connexion` → lien **Mot de passe oublié ?**.
2. `/mot-de-passe-oublie` : saisie de l'adresse. La réponse est **toujours la
   même** (200, même corps) que l'adresse existe ou non — impossible d'utiliser
   le formulaire pour découvrir qui est client.
3. E-mail : lien `…/update-password?token=…`, valable **60 minutes**, **usage
   unique**.
4. `/update-password` : nouveau mot de passe (≥ 6 caractères, confirmation).
   Le serveur ouvre la session tout de suite, et **toutes les sessions émises
   avant sont fermées**.

## Garde-fous

| Règle | Où |
|---|---|
| Jeton opaque de 32 octets, stocké **haché en SHA-256** | `server/store.ts` (`createAuthToken`) |
| Usage unique + expiration | `UPDATE … WHERE used_at IS NULL AND expires_at > now()` |
| Réponse neutre (adresse inconnue = adresse connue) | `server/routes/auth.ts` |
| 1 lien / minute / compte, 5 / 24 h | `store.resetThrottle` |
| Anciennes sessions invalidées | colonne `users.password_changed_at` + claim `pca` du JWT, vérifié dans `server/auth.ts` |
| Mot de passe ≥ 6 caractères, bcrypt coût 10 | `server/routes/auth.ts` |

Le jeton n'est jamais renvoyé au client en production : `AUTH_DEV_EXPOSE_LINKS`
ou `NODE_ENV !== 'production'` sont requis pour recevoir `devLink` dans la
réponse JSON.

## Base de données

`db/schema.sql` contient les ajouts **additifs** (rien n'est supprimé) :

```sql
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_changed_at timestamptz NOT NULL DEFAULT now();

CREATE TABLE IF NOT EXISTS auth_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type text NOT NULL,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
```

`initDb()` rejoue `db/schema.sql` à chaque démarrage : la migration s'applique
d'elle-même au premier déploiement.

## Transport d'e-mail

Choisi automatiquement par `server/mail.ts` :

| Variable | Transport | Remarque |
|---|---|---|
| `RESEND_API_KEY` | Resend | exige un **domaine vérifié** |
| `BREVO_API_KEY` | Brevo | un simple **expéditeur vérifié** suffit (pas de domaine) |
| `SMTP_URL` | SMTP | Gmail + mot de passe d'application |
| *(aucune)* | console | le lien s'écrit dans les logs du serveur |

Variables à poser sur le projet Vercel `easetask` :

```
BREVO_API_KEY=xkeysib-…
MAIL_FROM="EaseTask <bonjour@votredomaine.sn>"
APP_URL=https://easetask.vercel.app
```

Tant que `BREVO_API_KEY` (ou `SMTP_URL`) est absent, la demande répond 200 mais
**aucun e-mail ne part** : le lien n'existe que dans les logs.

## Vérifié de bout en bout

- lien valide → nouveau mot de passe : `200`, session ouverte, arrivée sur `/app` ;
- ancien cookie après reset : `401` (claim `pca` < `password_changed_at`) ;
- ancien mot de passe : `401`, nouveau : `200` ;
- jeton rejoué / expiré / inventé : `400`, message identique ;
- adresse inconnue : `200`, corps identique ;
- mot de passe trop court : `400` explicite ;
- deux demandes coup sur coup : la seconde ne crée pas de jeton ;
- pages `/mot-de-passe-oublie` et `/update-password` : 0 débordement horizontal
  à 390 et 1440 px, 0 erreur console.
