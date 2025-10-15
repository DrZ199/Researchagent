import { render, screen, fireEvent } from '@testing-library/react';
import FindingCard from '../../components/FindingCard';

// Mock finding data
const mockFinding = {
  id: '1',
  rank: 1,
  statement: 'Test finding statement',
  confidence: 'High',
  evidence: [
    {
      id: '1',
      quote: 'Test evidence quote',
      source_title: 'Test Source',
      location: 'Page 1'
    }
  ]
};

describe('FindingCard', () => {
  it('renders finding statement', () => {
    render(<FindingCard finding={mockFinding} />);
    expect(screen.getByText('Test finding statement')).toBeInTheDocument();
  });

  it('displays confidence level', () => {
    render(<FindingCard finding={mockFinding} />);
    expect(screen.getByText('High')).toBeInTheDocument();
  });

  it('displays finding rank', () => {
    render(<FindingCard finding={mockFinding} />);
    expect(screen.getByText('#1')).toBeInTheDocument();
  });

  it('shows evidence toggle button when evidence exists', () => {
    render(<FindingCard finding={mockFinding} />);
    expect(screen.getByText('Show Evidence (1)')).toBeInTheDocument();
  });

  it('expands evidence when show button is clicked', () => {
    render(<FindingCard finding={mockFinding} />);

    const toggleButton = screen.getByText('Show Evidence (1)');
    fireEvent.click(toggleButton);

    expect(
      screen.getByText((content, element) => {
        return element && element.textContent.includes('Test evidence quote');
      })
    ).toBeInTheDocument();
    expect(screen.getByText('Test Source')).toBeInTheDocument();
    expect(screen.getByText('Hide Evidence (1)')).toBeInTheDocument();
  });

  it('handles finding without evidence', () => {
    const findingWithoutEvidence = { ...mockFinding, evidence: [] };
    render(<FindingCard finding={findingWithoutEvidence} />);

    expect(screen.getByText('Test finding statement')).toBeInTheDocument();
    expect(screen.queryByText('Show Evidence')).not.toBeInTheDocument();
  });

  it('handles finding with no evidence property', () => {
    const findingWithNoEvidence = { ...mockFinding };
    delete findingWithNoEvidence.evidence;

    render(<FindingCard finding={findingWithNoEvidence} />);
    expect(screen.getByText('Test finding statement')).toBeInTheDocument();
    expect(screen.queryByText('Show Evidence')).not.toBeInTheDocument();
  });
});
