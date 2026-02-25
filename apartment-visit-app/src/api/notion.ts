import { Apartment, ApartmentStatus, AgentContact, RoomVisit } from '../types';

const NOTION_API = 'https://api.notion.com/v1';
const NOTION_VERSION = '2022-06-28';

// ============================================================
// Helpers de parsing des propriétés Notion
// ============================================================

function getTitle(prop: any): string {
  return prop?.title?.map((t: any) => t.plain_text).join('') || '';
}

function getRichText(prop: any): string {
  return prop?.rich_text?.map((t: any) => t.plain_text).join('') || '';
}

function getSelect(prop: any): string {
  return prop?.select?.name || '';
}

function getStatus(prop: any): string {
  // Notion "status" type vs "select" type
  return prop?.status?.name || prop?.select?.name || '';
}

function getNumber(prop: any): number | undefined {
  return prop?.number ?? undefined;
}

function getDate(prop: any): string | undefined {
  return prop?.date?.start ?? undefined;
}

function getUrl(prop: any): string | undefined {
  return prop?.url ?? undefined;
}

function getEmail(prop: any): string | undefined {
  return prop?.email ?? undefined;
}

function getPhone(prop: any): string | undefined {
  return prop?.phone_number ?? undefined;
}

function getTitleProp(props: Record<string, any>): string {
  const titleEntry = Object.values(props).find((p: any) => p.type === 'title');
  return getTitle(titleEntry);
}

// Tentatives de mapping des noms de propriétés courants
function getProp(props: Record<string, any>, ...names: string[]): any {
  for (const name of names) {
    if (props[name]) return props[name];
  }
  return undefined;
}

// ============================================================
// Parser: Notion Page → Apartment
// ============================================================

export function parseApartmentFromPage(page: any): Apartment {
  const props = page.properties as Record<string, any>;

  const statusProp = getProp(props, 'Statut', 'Status', 'État');
  const rawStatus = getStatus(statusProp) || getSelect(statusProp);

  const validStatuses: ApartmentStatus[] = [
    'À visiter',
    'Visité',
    'Dossier déposé',
    'Non retenu',
  ];
  const status: ApartmentStatus = validStatuses.includes(rawStatus as ApartmentStatus)
    ? (rawStatus as ApartmentStatus)
    : 'À visiter';

  const agentName = getRichText(getProp(props, 'Agent', 'Nom agent', 'Contact agent'));
  const agentPhone = getPhone(getProp(props, 'Téléphone agent', 'Téléphone', 'Tel agent', 'Phone'));
  const agentEmail = getEmail(getProp(props, 'Email agent', 'Email', 'Mail agent'));
  const agentAgency = getRichText(getProp(props, 'Agence', 'Agence immobilière', 'Agency'));

  return {
    id: page.id,
    name: getTitleProp(props) || 'Appartement sans nom',
    address: getRichText(getProp(props, 'Adresse', 'Address', 'Localisation')),
    price: getNumber(getProp(props, 'Loyer', 'Prix', 'Loyer mensuel', 'Price', 'Rent')),
    surface: getNumber(getProp(props, 'Surface', 'Superficie', 'Surface (m²)', 'Area')),
    rooms: getNumber(getProp(props, 'Pièces', 'Nombre de pièces', 'Rooms')),
    floor: getNumber(getProp(props, 'Étage', 'Floor')),
    status,
    visitDate: getDate(getProp(props, 'Date de visite', 'Date visite', 'Visit date', 'Date')),
    listingUrl: getUrl(getProp(props, 'Lien annonce', 'Lien', 'URL', 'Link', 'Annonce')),
    notes: getRichText(getProp(props, 'Notes', 'Remarques', 'Commentaires', 'Description')),
    dossierSubmitted: status === 'Dossier déposé',
    agent:
      agentName || agentPhone || agentEmail || agentAgency
        ? {
            name: agentName,
            phone: agentPhone,
            email: agentEmail,
            agency: agentAgency,
          }
        : undefined,
    coverImage: page.cover?.external?.url || page.cover?.file?.url,
  };
}

// ============================================================
// Classe principale NotionService
// ============================================================

export class NotionService {
  private token: string;
  private databaseId: string;

  constructor(token: string, databaseId: string) {
    this.token = token;
    this.databaseId = databaseId;
  }

  private headers(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.token}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
    };
  }

  /**
   * Récupère tous les appartements de la base de données Notion.
   */
  async fetchApartments(filterStatus?: ApartmentStatus): Promise<Apartment[]> {
    const body: any = {
      sorts: [
        {
          property: 'Date de visite',
          direction: 'ascending',
        },
      ],
      page_size: 100,
    };

    if (filterStatus) {
      body.filter = {
        or: [
          {
            property: 'Statut',
            select: { equals: filterStatus },
          },
          {
            property: 'Statut',
            status: { equals: filterStatus },
          },
        ],
      };
    }

    const response = await fetch(
      `${NOTION_API}/databases/${this.databaseId}/query`,
      {
        method: 'POST',
        headers: this.headers(),
        body: JSON.stringify(body),
      },
    );

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Notion API error ${response.status}: ${err}`);
    }

    const data = await response.json();
    return (data.results as any[]).map(parseApartmentFromPage);
  }

  /**
   * Met à jour le statut d'un appartement.
   */
  async updateStatus(pageId: string, status: ApartmentStatus): Promise<void> {
    // Essayer d'abord avec "select", puis avec "status"
    await this.patchPage(pageId, {
      Statut: { select: { name: status } },
    });
  }

  /**
   * Met à jour les informations de l'agent et le statut dossier.
   */
  async updateDossierInfo(
    pageId: string,
    dossierSubmitted: boolean,
    agent?: Partial<AgentContact>,
  ): Promise<void> {
    const properties: Record<string, any> = {
      Statut: {
        select: { name: dossierSubmitted ? 'Dossier déposé' : 'Visité' },
      },
    };

    if (agent?.name) {
      properties['Agent'] = {
        rich_text: [{ type: 'text', text: { content: agent.name } }],
      };
    }
    if (agent?.phone) {
      properties['Téléphone agent'] = { phone_number: agent.phone };
    }
    if (agent?.email) {
      properties['Email agent'] = { email: agent.email };
    }
    if (agent?.agency) {
      properties['Agence'] = {
        rich_text: [{ type: 'text', text: { content: agent.agency } }],
      };
    }

    await this.patchPage(pageId, properties);
  }

  /**
   * Met à jour les notes d'un appartement.
   */
  async updateNotes(pageId: string, notes: string): Promise<void> {
    await this.patchPage(pageId, {
      Notes: {
        rich_text: [{ type: 'text', text: { content: notes } }],
      },
    });
  }

  /**
   * Ajoute les photos de visite à la page Notion, organisées par pièce.
   * Chaque pièce aura un titre et une grille de photos.
   */
  async addVisitPhotosToPage(
    pageId: string,
    rooms: RoomVisit[],
    visitDate: string,
  ): Promise<void> {
    const blocks: any[] = [];

    // En-tête de section visite
    blocks.push({
      type: 'divider',
      divider: {},
    });

    blocks.push({
      type: 'heading_1',
      heading_1: {
        rich_text: [
          {
            type: 'text',
            text: { content: `📸 Visite du ${visitDate}` },
          },
        ],
        color: 'default',
      },
    });

    // Ajouter les photos par pièce
    for (const room of rooms) {
      if (room.media.length === 0) continue;

      // Titre de la pièce
      blocks.push({
        type: 'heading_2',
        heading_2: {
          rich_text: [
            {
              type: 'text',
              text: { content: `${room.icon} ${room.name}` },
            },
          ],
        },
      });

      // Images de la pièce (seulement celles uploadées)
      for (const media of room.media) {
        if (media.notionUrl && media.type === 'photo') {
          blocks.push({
            type: 'image',
            image: {
              type: 'external',
              external: { url: media.notionUrl },
              caption: [
                {
                  type: 'text',
                  text: { content: `${room.name}` },
                },
              ],
            },
          });
        }
      }
    }

    // Notion limite à 100 blocs par appel
    const chunkSize = 90;
    for (let i = 0; i < blocks.length; i += chunkSize) {
      const chunk = blocks.slice(i, i + chunkSize);
      await this.appendBlocks(pageId, chunk);
    }
  }

  /**
   * Ajoute un commentaire/note rapide sur la page.
   */
  async addNote(pageId: string, note: string): Promise<void> {
    await this.appendBlocks(pageId, [
      {
        type: 'callout',
        callout: {
          rich_text: [{ type: 'text', text: { content: note } }],
          icon: { type: 'emoji', emoji: '📝' },
          color: 'yellow_background',
        },
      },
    ]);
  }

  // ============================================================
  // Méthodes privées
  // ============================================================

  private async patchPage(
    pageId: string,
    properties: Record<string, any>,
  ): Promise<void> {
    const response = await fetch(`${NOTION_API}/pages/${pageId}`, {
      method: 'PATCH',
      headers: this.headers(),
      body: JSON.stringify({ properties }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.warn(`Notion PATCH page warning: ${response.status}: ${err}`);
    }
  }

  private async appendBlocks(pageId: string, children: any[]): Promise<void> {
    const response = await fetch(`${NOTION_API}/blocks/${pageId}/children`, {
      method: 'PATCH',
      headers: this.headers(),
      body: JSON.stringify({ children }),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Notion append blocks error ${response.status}: ${err}`);
    }
  }
}
