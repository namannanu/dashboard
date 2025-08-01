// Feedback Service for Frontend
export class FeedbackService {
  private baseUrl = 'http://localhost:3000/api/feedback';

  // Get all feedback (admin only)
  async getAllFeedback(token: string) {
    const response = await fetch(this.baseUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch feedback: ${response.statusText}`);
    }

    return response.json();
  }

  // Get specific feedback by ID
  async getFeedback(id: string, token: string) {
    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch feedback: ${response.statusText}`);
    }

    return response.json();
  }

  // Create new feedback (users can submit feedback)
  async createFeedback(feedbackData: {
    user: string;
    event: string;
    rating: number;
    category: string;
    subject: string;
    message: string;
  }, token: string) {
    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(feedbackData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Failed to submit feedback: ${response.statusText}`);
    }

    return response.json();
  }

  // Update feedback
  async updateFeedback(id: string, updateData: any, token: string) {
    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData),
    });

    if (!response.ok) {
      throw new Error(`Failed to update feedback: ${response.statusText}`);
    }

    return response.json();
  }

  // Mark feedback as reviewed (admin only)
  async markAsReviewed(id: string, token: string) {
    const response = await fetch(`${this.baseUrl}/${id}/review`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to mark feedback as reviewed: ${response.statusText}`);
    }

    return response.json();
  }
}

export const feedbackService = new FeedbackService();
