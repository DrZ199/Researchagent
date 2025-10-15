import { render, screen, waitFor } from '@testing-library/react';
import Home from '../../pages/index';

// Mock the TopNav component
jest.mock('../../components/TopNav', () => {
  return function MockTopNav() {
    return <nav data-testid='top-nav'>TopNav</nav>;
  };
});

// Mock Next.js Link component
jest.mock('next/link', () => {
  return function MockLink({ children, href }) {
    return <a href={href}>{children}</a>;
  };
});

describe('Home Page', () => {
  beforeEach(() => {
    // Mock successful fetch response
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        sessions: []
      })
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing', async () => {
    render(<Home />);
    expect(screen.getByTestId('top-nav')).toBeInTheDocument();
    expect(screen.getByText('Research Assistant')).toBeInTheDocument();
    expect(
      screen.getByText('AI-powered literature review and evidence extraction')
    ).toBeInTheDocument();
    expect(screen.getByText('Create New Research')).toBeInTheDocument();

    // Wait for loading to complete
    await waitFor(() => {
      expect(screen.queryByText('animate-pulse')).not.toBeInTheDocument();
    });
  });

  it('displays main heading and description', () => {
    render(<Home />);
    expect(screen.getByText('Research Assistant')).toBeInTheDocument();
    expect(
      screen.getByText('AI-powered literature review and evidence extraction')
    ).toBeInTheDocument();
  });

  it('has create new research button', () => {
    render(<Home />);
    const createButton = screen.getByText('Create New Research');
    expect(createButton).toBeInTheDocument();
    expect(createButton.closest('a')).toHaveAttribute('href', '/research/new');
  });

  it('fetches sessions on mount', async () => {
    render(<Home />);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/sessions/list?limit=6');
    });
  });
});
