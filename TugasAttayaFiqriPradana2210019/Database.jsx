// Database.jsx
import SQLite from 'react-native-sqlite-storage';

const DB_NAME = 'dbmobile2_2210019.db';
const TBL_INFO = 'informasi_2210019';
const TBL_CONTACT = 'contactperson_2210019';

const db = SQLite.openDatabase(
  { name: DB_NAME, location: 'default' },
  () => console.log('Database opened'),
  e => console.log('Database error:', e),
);

// helper rows -> array (iOS/Android aman)
const rowsToArray = rows => {
  if (rows && typeof rows.raw === 'function') return rows.raw();
  const out = [];
  for (let i = 0; i < rows.length; i++) out.push(rows.item(i));
  return out;
};

// ================== INIT: buat 2 tabel ==================
export const createTables = () => {
  db.transaction(tx => {
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS ${TBL_INFO} (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tanggal_2210019 TEXT,
        judul_2210019 TEXT,
        deskripsi_2210019 TEXT,
        gambar_2210019 TEXT
      )`,
      [],
      () => console.log(`Table "${TBL_INFO}" OK`),
      (_t, err) => (console.log(`Create ${TBL_INFO} err:`, err), true),
    );
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS ${TBL_CONTACT} (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        namalengkap_2210019 TEXT NOT NULL,
        nohandphone_2210019 TEXT NOT NULL,
        email_2210019 TEXT,
        alamat_2210019 TEXT,
        fotoprofile_2210019 TEXT
      )`,
      [],
      () => console.log(`Table "${TBL_CONTACT}" OK`),
      (_t, err) => (console.log(`Create ${TBL_CONTACT} err:`, err), true),
    );
  });
};

// ================== CRUD: INFORMASI ==================
export const getInformasi = () =>
  new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `SELECT * FROM ${TBL_INFO} ORDER BY id DESC`,
        [],
        (_t, { rows }) => resolve(rowsToArray(rows)),
        (_t, e) => reject(e),
      );
    });
  });

export const simpanInformasi = (judul, deskripsi, gambar, tanggal) =>
  new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `INSERT INTO ${TBL_INFO}
         (judul_2210019, deskripsi_2210019, gambar_2210019, tanggal_2210019)
         VALUES (?, ?, ?, ?)`,
        [judul, deskripsi, gambar, tanggal],
        (_t, res) => resolve(res),
        (_t, e) => reject(e),
      );
    });
  });

export const getInformasiById = id =>
  new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `SELECT * FROM ${TBL_INFO} WHERE id=?`,
        [id],
        (_t, { rows }) => resolve(rows.length ? rows.item(0) : null),
        (_t, e) => reject(e),
      );
    });
  });

export const updateInformasi = (id, judul, deskripsi, gambar, tanggal) =>
  new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `UPDATE ${TBL_INFO}
         SET judul_2210019=?, deskripsi_2210019=?, gambar_2210019=?, tanggal_2210019=?
         WHERE id=?`,
        [judul, deskripsi, gambar, tanggal, id],
        (_t, res) => resolve(res),
        (_t, e) => reject(e),
      );
    });
  });

export const deleteInformasi = id =>
  new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `DELETE FROM ${TBL_INFO} WHERE id=?`,
        [id],
        (_t, res) => resolve(res),
        (_t, e) => reject(e),
      );
    });
  });

// ================== CRUD: CONTACTPERSON ==================
export const getContacts = (search = '') =>
  new Promise((resolve, reject) => {
    const like = `%${search}%`;
    db.transaction(tx => {
      tx.executeSql(
        `SELECT id,
                namalengkap_2210019  AS namalengkap,
                nohandphone_2210019  AS nohandphone,
                email_2210019        AS email,
                alamat_2210019       AS alamat,
                fotoprofile_2210019  AS fotoprofile
         FROM ${TBL_CONTACT}
         WHERE namalengkap_2210019 LIKE ? OR nohandphone_2210019 LIKE ? OR email_2210019 LIKE ?
         ORDER BY id DESC`,
        [like, like, like],
        (_t, { rows }) => resolve(rowsToArray(rows)),
        (_t, e) => reject(e),
      );
    });
  });

export const insertContact = ({
  namalengkap,
  nohandphone,
  email,
  alamat,
  fotoprofile,
}) =>
  new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `INSERT INTO ${TBL_CONTACT}
         (namalengkap_2210019, nohandphone_2210019, email_2210019, alamat_2210019, fotoprofile_2210019)
         VALUES (?, ?, ?, ?, ?)`,
        [
          namalengkap,
          nohandphone,
          email ?? null,
          alamat ?? null,
          fotoprofile ?? null,
        ],
        (_t, res) => resolve(res.insertId),
        (_t, e) => reject(e),
      );
    });
  });

export const getContactById = id =>
  new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `SELECT id,
                namalengkap_2210019  AS namalengkap,
                nohandphone_2210019  AS nohandphone,
                email_2210019        AS email,
                alamat_2210019       AS alamat,
                fotoprofile_2210019  AS fotoprofile
         FROM ${TBL_CONTACT} WHERE id=?`,
        [id],
        (_t, { rows }) => resolve(rows.length ? rows.item(0) : null),
        (_t, e) => reject(e),
      );
    });
  });

export const updateContact = (
  id,
  { namalengkap, nohandphone, email, alamat, fotoprofile },
) =>
  new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `UPDATE ${TBL_CONTACT}
         SET namalengkap_2210019=?, nohandphone_2210019=?, email_2210019=?, alamat_2210019=?, fotoprofile_2210019=?
         WHERE id=?`,
        [
          namalengkap,
          nohandphone,
          email ?? null,
          alamat ?? null,
          fotoprofile ?? null,
          id,
        ],
        (_t, res) => resolve(res),
        (_t, e) => reject(e),
      );
    });
  });

export const deleteContact = id =>
  new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `DELETE FROM ${TBL_CONTACT} WHERE id=?`,
        [id],
        (_t, res) => resolve(res),
        (_t, e) => reject(e),
      );
    });
  });

export const searchInformasi = (keyword = '') =>
  new Promise((resolve, reject) => {
    const like = `%${keyword}%`;
    db.transaction(tx => {
      tx.executeSql(
        `SELECT * FROM ${TBL_INFO}
         WHERE judul_2210019 LIKE ? OR deskripsi_2210019 LIKE ? OR tanggal_2210019 LIKE ?
         ORDER BY id DESC`,
        [like, like, like],
        (_t, { rows }) => resolve(rowsToArray(rows)),
        (_t, e) => reject(e),
      );
    });
  });

export const createUsersTable = () => {
  db.transaction(tx => {
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS users2210019 (
        id2210019 INTEGER PRIMARY KEY AUTOINCREMENT,
        username2210019 TEXT NOT NULL,
        password2210019 TEXT NOT NULL,
        email2210019 TEXT NOT NULL,
        namalengkap2210019 TEXT NOT NULL
      )`,
      [],
      () => console.log('Table "users" berhasil dibuat'),
      error => console.log('Error membuat table "users":', error),
    );
  });
};

export const registerUser = (username, password, email, namalengkap) => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        'INSERT INTO users2210019 (username2210019, password2210019, email2210019, namalengkap2210019) VALUES (?, ?, ?, ?)',
        [username, password, email, namalengkap],
        (_, results) => resolve(results),
        (_, error) => reject(error),
      );
    });
  });
};

// Perintah untuk verifikasi login pengguna
export const verifyLogin = (username, password) => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        'SELECT * FROM users2210019 WHERE username2210019 = ? AND password2210019 = ?',
        [username, password],
        (_, { rows }) => {
          if (rows.length > 0) {
            resolve(rows.item(0));
          } else {
            reject('Username atau Password salah');
          }
        },
        (_, error) => reject(error),
      );
    });
  });
};
export default db;
