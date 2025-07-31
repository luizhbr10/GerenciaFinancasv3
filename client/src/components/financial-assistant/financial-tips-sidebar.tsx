import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, RefreshCw, X, TrendingUp, PiggyBank, AlertTriangle, Lightbulb } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { motion, AnimatePresence } from "framer-motion";

interface FinancialTip {
  tip: string;
  characterMood: 'happy' | 'concerned' | 'excited' | 'thoughtful';
  priority: 'low' | 'medium' | 'high';
  category: 'saving' | 'budgeting' | 'investment' | 'spending' | 'general';
  timestamp: string;
}

interface FinancialTipsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  currentPage?: string;
}

const CharacterAvatar = ({ mood }: { mood: FinancialTip['characterMood'] }) => {
  const moodStyles = {
    happy: "bg-green-100 text-green-600 border-green-200",
    excited: "bg-blue-100 text-blue-600 border-blue-200", 
    concerned: "bg-yellow-100 text-yellow-600 border-yellow-200",
    thoughtful: "bg-purple-100 text-purple-600 border-purple-200"
  };

  const moodEmojis = {
    happy: "😊",
    excited: "🤩", 
    concerned: "🤔",
    thoughtful: "💡"
  };

  return (
    <motion.div
      initial={{ scale: 0.8 }}
      animate={{ scale: 1 }}
      className={`w-12 h-12 rounded-full border-2 flex items-center justify-center text-xl ${moodStyles[mood]}`}
    >
      {moodEmojis[mood]}
    </motion.div>
  );
};

const PriorityIcon = ({ priority }: { priority: FinancialTip['priority'] }) => {
  const icons = {
    low: <Lightbulb className="w-4 h-4" />,
    medium: <TrendingUp className="w-4 h-4" />,
    high: <AlertTriangle className="w-4 h-4" />
  };

  const colors = {
    low: "bg-blue-100 text-blue-700",
    medium: "bg-yellow-100 text-yellow-700", 
    high: "bg-red-100 text-red-700"
  };

  return (
    <Badge variant="secondary" className={colors[priority]}>
      {icons[priority]}
      <span className="ml-1 capitalize">{priority === 'low' ? 'Baixa' : priority === 'medium' ? 'Média' : 'Alta'}</span>
    </Badge>
  );
};

const CategoryIcon = ({ category }: { category: FinancialTip['category'] }) => {
  const icons = {
    saving: <PiggyBank className="w-4 h-4" />,
    budgeting: <TrendingUp className="w-4 h-4" />,
    investment: <Sparkles className="w-4 h-4" />,
    spending: <AlertTriangle className="w-4 h-4" />,
    general: <Lightbulb className="w-4 h-4" />
  };

  return icons[category];
};

export default function FinancialTipsSidebar({ isOpen, onClose, currentPage }: FinancialTipsSidebarProps) {
  const queryClient = useQueryClient();
  const [tipHistory, setTipHistory] = useState<FinancialTip[]>([]);

  // Fetch current AI tip
  const { data: currentTip, isLoading } = useQuery<FinancialTip>({
    queryKey: ['/api/financial-tips/current'],
    enabled: isOpen,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Generate new tip mutation
  const generateTipMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/financial-tips/generate", {
        context: currentPage || 'dashboard'
      });
      return response.json();
    },
    onSuccess: (newTip) => {
      queryClient.setQueryData(['/api/financial-tips/current'], newTip);
      setTipHistory(prev => [newTip, ...prev.slice(0, 4)]); // Keep last 5 tips
    },
  });

  // Add current tip to history when it changes
  useEffect(() => {
    if (currentTip && !tipHistory.find(tip => tip.timestamp === currentTip.timestamp)) {
      setTipHistory(prev => [currentTip, ...prev.slice(0, 4)]);
    }
  }, [currentTip]);

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="fixed right-0 top-0 h-full w-80 bg-white shadow-2xl z-50 flex flex-col border-l border-gray-200"
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
              F
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">Fina</h2>
              <p className="text-xs text-gray-500">Sua assistente financeira</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Current Tip */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-8"
            >
              <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-500 mb-2" />
              <p className="text-sm text-gray-500">Gerando dica personalizada...</p>
            </motion.div>
          ) : currentTip ? (
            <motion.div
              key={currentTip.timestamp}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CharacterAvatar mood={currentTip.characterMood} />
                    <div className="flex items-center space-x-2">
                      <CategoryIcon category={currentTip.category} />
                      <PriorityIcon priority={currentTip.priority} />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-800 font-medium leading-relaxed">
                    {currentTip.tip}
                  </p>
                  <div className="mt-3 flex justify-between items-center">
                    <span className="text-xs text-gray-500">
                      {new Date(currentTip.timestamp).toLocaleTimeString('pt-BR', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => generateTipMutation.mutate()}
                      disabled={generateTipMutation.isPending}
                      className="h-7 px-2 text-xs"
                    >
                      {generateTipMutation.isPending ? (
                        <RefreshCw className="w-3 h-3 animate-spin mr-1" />
                      ) : (
                        <Sparkles className="w-3 h-3 mr-1" />
                      )}
                      Nova dica
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Tip History */}
        {tipHistory.length > 1 && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
              <Lightbulb className="w-4 h-4 mr-2" />
              Dicas Anteriores
            </h3>
            <div className="space-y-3">
              {tipHistory.slice(1).map((tip, index) => (
                <motion.div
                  key={tip.timestamp}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="bg-gray-50 border-gray-200">
                    <CardContent className="p-3">
                      <div className="flex items-start space-x-3">
                        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm">
                          <CategoryIcon category={tip.category} />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm text-gray-700 leading-relaxed">
                            {tip.tip}
                          </p>
                          <span className="text-xs text-gray-400 mt-1 block">
                            {new Date(tip.timestamp).toLocaleTimeString('pt-BR', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-100">
        <Button
          onClick={() => generateTipMutation.mutate()}
          disabled={generateTipMutation.isPending}
          className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
        >
          {generateTipMutation.isPending ? (
            <RefreshCw className="w-4 h-4 animate-spin mr-2" />
          ) : (
            <Sparkles className="w-4 h-4 mr-2" />
          )}
          Gerar Nova Dica
        </Button>
      </div>
    </motion.div>
  );
}