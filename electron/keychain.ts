import keytar from 'keytar';

const SERVICE = 'RiponWebTechOffice';

export class KeychainStore {
  /**
   * Store an API key / secret in the OS keychain (Windows Credential Manager).
   */
  static async set(account: string, secret: string): Promise<void> {
    await keytar.setPassword(SERVICE, account, secret);
  }

  /**
   * Retrieve an API key / secret from the OS keychain.
   * Returns null if not found.
   */
  static async get(account: string): Promise<string | null> {
    const secret = await keytar.getPassword(SERVICE, account);
    return secret ?? null;
  }

  /**
   * Delete an API key / secret from the OS keychain.
   */
  static async delete(account: string): Promise<boolean> {
    return await keytar.deletePassword(SERVICE, account);
  }

  /**
   * List all stored accounts in the keychain.
   */
  static async listAccounts(): Promise<string[]> {
    const credentials = await keytar.findCredentials(SERVICE);
    return credentials.map((c) => c.account);
  }
}

export default KeychainStore;
