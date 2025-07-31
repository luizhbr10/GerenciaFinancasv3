import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, MessageCircle } from "lucide-react";
import { motion } from "framer-motion";
import FinancialTipsSidebar from "./financial-tips-sidebar";

interface TipsTriggerButtonProps {
  currentPage?: string;
  hasNewTip?: boolean;
}

export default function TipsTriggerButton({ currentPage, hasNewTip }: TipsTriggerButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", damping: 15, stiffness: 300 }}
        className="fixed bottom-6 right-6 z-40"
      >
        <Button
          onClick={() => setIsOpen(true)}
          className="relative h-14 w-14 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-200"
        >
          <div className="relative">
            <Sparkles className="w-6 h-6 text-white" />
            {hasNewTip && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-2 -right-2"
              >
                <Badge className="h-5 w-5 rounded-full p-0 bg-red-500 text-white text-xs flex items-center justify-center">
                  !
                </Badge>
              </motion.div>
            )}
          </div>
        </Button>
        
        {/* Floating tooltip */}
        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1, duration: 0.3 }}
          className="absolute right-16 top-1/2 transform -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm whitespace-nowrap"
        >
          Fina - Dicas Financeiras
          <div className="absolute right-0 top-1/2 transform translate-x-1 -translate-y-1/2 w-2 h-2 bg-gray-900 rotate-45"></div>
        </motion.div>
      </motion.div>

      <FinancialTipsSidebar
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        currentPage={currentPage}
      />
    </>
  );
}