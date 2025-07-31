import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, X, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface ProcessedTransaction {
  date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  confidence: number;
}

interface UploadResult {
  totalTransactions: number;
  processedTransactions: ProcessedTransaction[];
  errors: string[];
  summary: {
    totalIncome: number;
    totalExpenses: number;
    categoriesFound: string[];
  };
}

export default function BankStatementUpload({ onSuccess }: { onSuccess?: () => void }) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [processingResult, setProcessingResult] = useState<UploadResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('bankStatement', file);
      
      const response = await fetch('/api/bank-statement/upload', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error('Erro ao processar arquivo');
      }
      
      return response.json();
    },
    onSuccess: (result: UploadResult) => {
      setProcessingResult(result);
      setUploadProgress(100);
      toast({
        title: "Extrato processado com sucesso!",
        description: `${result.totalTransactions} transações identificadas`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro no processamento",
        description: error.message,
        variant: "destructive",
      });
      setUploadProgress(0);
    },
  });

  const importMutation = useMutation({
    mutationFn: async (transactions: ProcessedTransaction[]) => {
      const response = await apiRequest("POST", "/api/bank-statement/import", {
        transactions
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      toast({
        title: "Transações importadas!",
        description: "Suas transações foram adicionadas com sucesso",
      });
      setProcessingResult(null);
      setSelectedFile(null);
      if (onSuccess) onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro na importação",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = [
        'application/pdf',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/csv',
        'application/x-ofx'
      ];
      
      if (!allowedTypes.includes(file.type) && !file.name.toLowerCase().endsWith('.ofx')) {
        toast({
          title: "Formato não suportado",
          description: "Aceitos: PDF, Excel, CSV ou OFX",
          variant: "destructive",
        });
        return;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "Arquivo muito grande",
          description: "Tamanho máximo: 10MB",
          variant: "destructive",
        });
        return;
      }

      setSelectedFile(file);
      setProcessingResult(null);
      setUploadProgress(0);
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      setUploadProgress(10);
      uploadMutation.mutate(selectedFile);
    }
  };

  const handleImport = () => {
    if (processingResult) {
      importMutation.mutate(processingResult.processedTransactions);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    setProcessingResult(null);
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getFileIcon = (fileName: string) => {
    const extension = fileName.toLowerCase().split('.').pop();
    return <FileText className="w-5 h-5" />;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Upload className="w-5 h-5" />
          <span>Importar Extrato Bancário</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!selectedFile && !processingResult && (
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Faça upload do seu extrato
            </h3>
            <p className="text-gray-600 mb-4">
              Suporte para PDF, Excel, CSV ou OFX (máx. 10MB)
            </p>
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileSelect}
              accept=".pdf,.xlsx,.xls,.csv,.ofx"
              className="hidden"
            />
            <Button onClick={() => fileInputRef.current?.click()}>
              Selecionar Arquivo
            </Button>
          </div>
        )}

        {selectedFile && !processingResult && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                {getFileIcon(selectedFile.name)}
                <div>
                  <p className="font-medium">{selectedFile.name}</p>
                  <p className="text-sm text-gray-600">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={clearFile}>
                <X className="w-4 h-4" />
              </Button>
            </div>

            {uploadProgress > 0 && uploadProgress < 100 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Processando com IA...</span>
                  <span className="text-sm text-gray-600">{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} className="w-full" />
              </div>
            )}

            <div className="flex space-x-2">
              <Button 
                onClick={handleUpload} 
                disabled={uploadMutation.isPending}
                className="flex-1"
              >
                {uploadMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processando...
                  </>
                ) : (
                  'Processar com IA'
                )}
              </Button>
              <Button variant="outline" onClick={clearFile}>
                Cancelar
              </Button>
            </div>
          </div>
        )}

        {processingResult && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Resultado do Processamento</h3>
              <Badge variant="success">
                <CheckCircle className="w-3 h-3 mr-1" />
                Concluído
              </Badge>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-sm text-blue-600">Total de Transações</p>
                <p className="text-2xl font-bold text-blue-900">
                  {processingResult.totalTransactions}
                </p>
              </div>
              <div className="bg-green-50 p-3 rounded-lg">
                <p className="text-sm text-green-600">Receitas</p>
                <p className="text-2xl font-bold text-green-900">
                  R$ {processingResult.summary.totalIncome.toFixed(2)}
                </p>
              </div>
              <div className="bg-red-50 p-3 rounded-lg">
                <p className="text-sm text-red-600">Despesas</p>
                <p className="text-2xl font-bold text-red-900">
                  R$ {processingResult.summary.totalExpenses.toFixed(2)}
                </p>
              </div>
            </div>

            {/* Errors */}
            {processingResult.errors.length > 0 && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Alguns problemas foram encontrados: {processingResult.errors.join(', ')}
                </AlertDescription>
              </Alert>
            )}

            {/* Preview of transactions */}
            <div className="space-y-2">
              <h4 className="font-medium">Prévia das Transações</h4>
              <div className="max-h-64 overflow-y-auto space-y-2">
                {processingResult.processedTransactions.slice(0, 10).map((transaction, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex-1">
                      <p className="font-medium">{transaction.description}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(transaction.date).toLocaleDateString('pt-BR')} • {transaction.category}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`font-semibold ${
                        transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.type === 'income' ? '+' : '-'}R$ {Math.abs(transaction.amount).toFixed(2)}
                      </span>
                      <Badge variant={transaction.confidence > 0.8 ? "success" : "warning"} className="text-xs">
                        {Math.round(transaction.confidence * 100)}%
                      </Badge>
                    </div>
                  </div>
                ))}
                {processingResult.processedTransactions.length > 10 && (
                  <p className="text-sm text-gray-600 text-center">
                    E mais {processingResult.processedTransactions.length - 10} transações...
                  </p>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-2">
              <Button 
                onClick={handleImport}
                disabled={importMutation.isPending}
                className="flex-1"
              >
                {importMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Importando...
                  </>
                ) : (
                  'Importar Transações'
                )}
              </Button>
              <Button variant="outline" onClick={clearFile}>
                Cancelar
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}