import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  NOTION_TOKEN: '@visite_appart/notion_token',
  NOTION_DATABASE_ID: '@visite_appart/notion_db_id',
  IMGBB_API_KEY: '@visite_appart/imgbb_key',
  SETUP_DONE: '@visite_appart/setup_done',
};

export interface AppConfig {
  notionToken: string;
  notionDatabaseId: string;
  imgbbApiKey: string;
}

export async function saveConfig(config: AppConfig): Promise<void> {
  await AsyncStorage.multiSet([
    [KEYS.NOTION_TOKEN, config.notionToken],
    [KEYS.NOTION_DATABASE_ID, config.notionDatabaseId],
    [KEYS.IMGBB_API_KEY, config.imgbbApiKey],
    [KEYS.SETUP_DONE, 'true'],
  ]);
}

export async function loadConfig(): Promise<AppConfig | null> {
  const values = await AsyncStorage.multiGet([
    KEYS.NOTION_TOKEN,
    KEYS.NOTION_DATABASE_ID,
    KEYS.IMGBB_API_KEY,
    KEYS.SETUP_DONE,
  ]);

  const map = Object.fromEntries(values.map(([k, v]) => [k, v ?? '']));

  if (!map[KEYS.SETUP_DONE] || !map[KEYS.NOTION_TOKEN]) {
    return null;
  }

  return {
    notionToken: map[KEYS.NOTION_TOKEN],
    notionDatabaseId: map[KEYS.NOTION_DATABASE_ID] || '0f45308e7f494b43bd80e88aaf49646a',
    imgbbApiKey: map[KEYS.IMGBB_API_KEY],
  };
}

export async function clearConfig(): Promise<void> {
  await AsyncStorage.multiRemove(Object.values(KEYS));
}
