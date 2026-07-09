/** User / Profile entity - mirrors the `profiles` table */
class User {
  constructor({ id, name, email, avatar_url, created_at }) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.avatarUrl = avatar_url || null;
    this.createdAt = created_at;
  }
  static fromRow(row) { return row ? new User(row) : null; }
}
module.exports = User;
