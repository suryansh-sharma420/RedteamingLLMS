import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Pencil,
  Play,
  GitCompare,
  FileCode,
  Download,
  Copy,
  Share2,
  Trash2,
} from 'lucide-react';
import yaml from 'js-yaml';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useUpdateEvalName, useDeleteEval, useCopyEval } from '@/hooks/useEvalDetail';
import type { EvalDetail } from '@/lib/api';

interface EvalActionsDropdownProps {
  evalData: EvalDetail;
}

const EvalActionsDropdown = ({ evalData }: EvalActionsDropdownProps) => {
  const navigate = useNavigate();
  const updateName = useUpdateEvalName();
  const deleteEval = useDeleteEval();
  const copyMutation = useCopyEval();

  const [editNameOpen, setEditNameOpen] = useState(false);
  const [newName, setNewName] = useState(evalData.description || evalData.id);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [yamlOpen, setYamlOpen] = useState(false);

  const handleEditName = () => {
    updateName.mutate(
      { id: evalData.id, description: newName },
      { onSuccess: () => setEditNameOpen(false) }
    );
  };

  const handleDelete = () => {
    deleteEval.mutate([evalData.id], {
      onSuccess: () => {
        setDeleteOpen(false);
        navigate('/evals');
      },
    });
  };

  const handleCopy = () => {
    copyMutation.mutate(evalData.id, {
      onSuccess: (data) => {
        alert('Evaluation duplicated successfully!');
        navigate(`/eval/${data.id}`);
      },
      onError: () => {
        alert('Failed to duplicate evaluation.');
      }
    });
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    alert('Link copied to clipboard!');
  };

  const handleEditAndRerun = () => {
    alert('Edit and re-run: This feature will allow you to modify the evaluation configuration (prompts, providers, etc.) and trigger a new run via promptfoo. This orchestration is under development.');
  };

  const handleCompare = () => {
    alert('Compare: This will allow you to select another evaluation and view a side-by-side comparison of results. Coming soon!');
  };

  const handleDownload = () => {
    const blob = new Blob([JSON.stringify(evalData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${evalData.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const yamlContent = (() => {
    try {
      return yaml.dump(evalData.config, { lineWidth: 120, noRefs: true });
    } catch {
      return '# Could not convert config to YAML';
    }
  })();

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            Eval actions
            <ChevronDown className="ml-1 w-3.5 h-3.5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52 bg-popover border-border">
          <DropdownMenuItem onClick={handleEditName} className="cursor-pointer">
            <Pencil className="w-4 h-4 mr-2" />
            Edit name
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleEditAndRerun} className="cursor-pointer">
            <Play className="w-4 h-4 mr-2" />
            Edit and re-run
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleCompare} className="cursor-pointer">
            <GitCompare className="w-4 h-4 mr-2" />
            Compare with another eval
          </DropdownMenuItem>
          <DropdownMenuSeparator className="bg-border" />
          <DropdownMenuItem onClick={() => setYamlOpen(true)} className="cursor-pointer">
            <FileCode className="w-4 h-4 mr-2" />
            View YAML
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleDownload} className="cursor-pointer">
            <Download className="w-4 h-4 mr-2" />
            Download
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleCopy} className="cursor-pointer">
            <Copy className="w-4 h-4 mr-2" />
            Copy
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleShare} className="cursor-pointer">
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </DropdownMenuItem>
          <DropdownMenuSeparator className="bg-border" />
          <DropdownMenuItem onClick={() => setDeleteOpen(true)} className="cursor-pointer text-red-400 focus:text-red-400">
            <Trash2 className="w-4 h-4 mr-2" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Edit Name Dialog */}
      <Dialog open={editNameOpen} onOpenChange={setEditNameOpen}>
        <DialogContent className="sm:max-w-md bg-[#1a1a1a] border-[#2a2a2a]">
          <DialogHeader>
            <DialogTitle>Edit evaluation name</DialogTitle>
          </DialogHeader>
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Enter a name..."
            onKeyDown={(e) => e.key === 'Enter' && handleEditName()}
          />
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setEditNameOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleEditName} disabled={updateName.isPending}>
              {updateName.isPending ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-md bg-[#1a1a1a] border-[#2a2a2a]">
          <DialogHeader>
            <DialogTitle>Delete evaluation</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <span className="font-mono text-foreground">{evalData.id}</span>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" size="sm" onClick={handleDelete} disabled={deleteEval.isPending}>
              {deleteEval.isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* YAML View Dialog */}
      <Dialog open={yamlOpen} onOpenChange={setYamlOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[80vh] bg-[#1a1a1a] border-[#2a2a2a]">
          <DialogHeader>
            <DialogTitle>Configuration YAML</DialogTitle>
          </DialogHeader>
          <pre className="overflow-auto max-h-[60vh] rounded-lg bg-[#111] p-4 text-xs font-mono text-green-300 border border-[#2a2a2a]">
            {yamlContent}
          </pre>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default EvalActionsDropdown;
