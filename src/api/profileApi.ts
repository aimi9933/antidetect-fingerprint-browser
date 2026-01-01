/**
 * Profile API client
 */

export class ProfileApi {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  async getAll() {
    const response = await fetch(`${this.baseUrl}/profiles`);
    return response.json();
  }

  async getById(id: string) {
    const response = await fetch(`${this.baseUrl}/profiles/${id}`);
    return response.json();
  }

  async create(data: any) {
    const response = await fetch(`${this.baseUrl}/profiles`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return response.json();
  }

  async update(id: string, data: any) {
    const response = await fetch(`${this.baseUrl}/profiles/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return response.json();
  }

  async delete(id: string) {
    const response = await fetch(`${this.baseUrl}/profiles/${id}`, {
      method: 'DELETE',
    });
    return response.json();
  }
}
