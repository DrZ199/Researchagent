import { useState } from 'react';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';
import EvidenceItem from './EvidenceItem';

export default function FindingCard({ finding }) {
  const [expanded, setExpanded] = useState(false);

  const confidenceColors = {
    High: 'success',
    Medium: 'warning',
    Low: 'secondary'
  };

  return (
    <Card className="mb-4">
      <CardContent className="pt-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-semibold text-gray-500">#{finding.rank}</span>
              <Badge variant={confidenceColors[finding.confidence]}>
                {finding.confidence}
              </Badge>
            </div>
            <p className="text-base font-medium">{finding.statement}</p>
          </div>
        </div>

        {finding.evidence && finding.evidence.length > 0 && (
          <div className="mt-4">
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-sm text-primary hover:underline"
            >
              {expanded ? 'Hide' : 'Show'} Evidence ({finding.evidence.length})
            </button>

            {expanded && (
              <div className="mt-3 space-y-2">
                {finding.evidence.map((ev, idx) => (
                  <EvidenceItem key={idx} evidence={ev} />
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
