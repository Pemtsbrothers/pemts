# PEMTS Developer Scripts

These scripts are intended for local development and administration of the PEMTS Platform.

---

## List Users

```bash
npm run users:list
```

Lists all registered users.

---

## Promote User to Administrator

```bash
npm run users:admin -- user@example.com
```

Promotes a user to the `admin` role.

---

## Change User Role

```bash
npm run users:role -- user@example.com admin
```

Changes a user's role (`admin` or `user`).

---

## Delete User

```bash
npm run users:delete -- user@example.com
```

Deletes a user from the development database.