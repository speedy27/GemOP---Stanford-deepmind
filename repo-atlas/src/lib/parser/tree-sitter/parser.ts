import type { SyntaxNode, Tree, SupportedLanguage } from "./index";
import { parseCode, getLanguageFromExtension } from "./index";

export interface ParsedFile {
  path: string;
  language: SupportedLanguage;
  tree: Tree;
  imports: ImportInfo[];
  exports: ExportInfo[];
  functions: FunctionInfo[];
  classes: ClassInfo[];
  variables: VariableInfo[];
}

export interface ImportInfo {
  source: string;
  specifiers: string[];
  isDefault: boolean;
  isNamespace: boolean;
  line: number;
  column: number;
}

export interface ExportInfo {
  name: string;
  type: "function" | "class" | "variable" | "default" | "namespace";
  line: number;
  column: number;
}

export interface FunctionInfo {
  name: string;
  parameters: ParameterInfo[];
  returnType?: string;
  isAsync: boolean;
  isExported: boolean;
  startLine: number;
  endLine: number;
  complexity: number;
  calls: string[];
}

export interface ClassInfo {
  name: string;
  methods: FunctionInfo[];
  properties: PropertyInfo[];
  extends?: string;
  implements: string[];
  isExported: boolean;
  startLine: number;
  endLine: number;
}

export interface VariableInfo {
  name: string;
  type?: string;
  isConst: boolean;
  isExported: boolean;
  line: number;
}

export interface ParameterInfo {
  name: string;
  type?: string;
  defaultValue?: string;
  isOptional: boolean;
}

export interface PropertyInfo {
  name: string;
  type?: string;
  isPrivate: boolean;
  isStatic: boolean;
}

/**
 * Parse a file and extract all code information
 */
export async function parseFile(
  code: string,
  path: string
): Promise<ParsedFile | null> {
  const extension = path.split(".").pop() || "";
  const language = getLanguageFromExtension(extension);
  
  if (!language) {
    return null;
  }
  
  const tree = await parseCode(code, language);
  
  return {
    path,
    language,
    tree,
    imports: extractImports(tree.rootNode, language),
    exports: extractExports(tree.rootNode, language),
    functions: extractFunctions(tree.rootNode, language),
    classes: extractClasses(tree.rootNode, language),
    variables: extractVariables(tree.rootNode, language),
  };
}

/**
 * Query syntax tree with pattern
 */
export function querySyntaxTree(
  tree: Tree,
  nodeTypes: string[]
): SyntaxNode[] {
  const results: SyntaxNode[] = [];
  
  function traverse(node: SyntaxNode) {
    if (nodeTypes.includes(node.type)) {
      results.push(node);
    }
    for (const child of node.children) {
      traverse(child);
    }
  }
  
  traverse(tree.rootNode);
  return results;
}

// Language-specific extractors
function extractImports(root: SyntaxNode, language: SupportedLanguage): ImportInfo[] {
  const imports: ImportInfo[] = [];
  
  if (language === "typescript" || language === "tsx" || language === "javascript") {
    const importNodes = querySyntaxTree({ rootNode: root } as Tree, ["import_statement"]);
    
    for (const node of importNodes) {
      const sourceNode = node.childForFieldName("source");
      const source = sourceNode?.text.replace(/['"]/g, "") || "";
      
      const specifiers: string[] = [];
      let isDefault = false;
      let isNamespace = false;
      
      // Find import clause
      for (const child of node.children) {
        if (child.type === "import_clause") {
          for (const spec of child.children) {
            if (spec.type === "identifier") {
              specifiers.push(spec.text);
              isDefault = true;
            } else if (spec.type === "namespace_import") {
              isNamespace = true;
              const name = spec.childForFieldName("name");
              if (name) specifiers.push(name.text);
            } else if (spec.type === "named_imports") {
              for (const named of spec.children) {
                if (named.type === "import_specifier") {
                  const name = named.childForFieldName("name");
                  const alias = named.childForFieldName("alias");
                  specifiers.push(alias?.text || name?.text || "");
                }
              }
            }
          }
        }
      }
      
      imports.push({
        source,
        specifiers: specifiers.filter(Boolean),
        isDefault,
        isNamespace,
        line: node.startPosition.row + 1,
        column: node.startPosition.column,
      });
    }
  } else if (language === "python") {
    // Python imports
    const importNodes = querySyntaxTree({ rootNode: root } as Tree, ["import_statement", "import_from_statement"]);
    
    for (const node of importNodes) {
      if (node.type === "import_statement") {
        for (const child of node.children) {
          if (child.type === "dotted_name") {
            imports.push({
              source: child.text,
              specifiers: [child.text.split(".").pop() || ""],
              isDefault: true,
              isNamespace: false,
              line: node.startPosition.row + 1,
              column: node.startPosition.column,
            });
          }
        }
      } else if (node.type === "import_from_statement") {
        const moduleNode = node.childForFieldName("module_name");
        const source = moduleNode?.text || "";
        const specifiers: string[] = [];
        
        for (const child of node.children) {
          if (child.type === "dotted_name" && child !== moduleNode) {
            specifiers.push(child.text);
          } else if (child.type === "aliased_import") {
            const name = child.childForFieldName("name");
            specifiers.push(name?.text || "");
          }
        }
        
        imports.push({
          source,
          specifiers,
          isDefault: false,
          isNamespace: false,
          line: node.startPosition.row + 1,
          column: node.startPosition.column,
        });
      }
    }
  }
  
  return imports;
}

function extractExports(root: SyntaxNode, language: SupportedLanguage): ExportInfo[] {
  const exports: ExportInfo[] = [];
  
  if (language === "typescript" || language === "tsx" || language === "javascript") {
    const exportNodes = querySyntaxTree({ rootNode: root } as Tree, [
      "export_statement",
      "export_specifier",
    ]);
    
    for (const node of exportNodes) {
      if (node.type === "export_statement") {
        // Check for default export
        const hasDefault = node.children.some((c) => c.type === "default");
        
        // Find the declaration
        for (const child of node.children) {
          if (child.type === "function_declaration" || child.type === "function") {
            const nameNode = child.childForFieldName("name");
            exports.push({
              name: nameNode?.text || "default",
              type: hasDefault ? "default" : "function",
              line: node.startPosition.row + 1,
              column: node.startPosition.column,
            });
          } else if (child.type === "class_declaration") {
            const nameNode = child.childForFieldName("name");
            exports.push({
              name: nameNode?.text || "default",
              type: hasDefault ? "default" : "class",
              line: node.startPosition.row + 1,
              column: node.startPosition.column,
            });
          } else if (child.type === "lexical_declaration") {
            for (const declarator of child.children) {
              if (declarator.type === "variable_declarator") {
                const nameNode = declarator.childForFieldName("name");
                exports.push({
                  name: nameNode?.text || "",
                  type: "variable",
                  line: node.startPosition.row + 1,
                  column: node.startPosition.column,
                });
              }
            }
          }
        }
      }
    }
  }
  
  return exports;
}

function extractFunctions(root: SyntaxNode, language: SupportedLanguage): FunctionInfo[] {
  const functions: FunctionInfo[] = [];
  
  const functionTypes = language === "python"
    ? ["function_definition"]
    : ["function_declaration", "arrow_function", "method_definition"];
  
  const functionNodes = querySyntaxTree({ rootNode: root } as Tree, functionTypes);
  
  for (const node of functionNodes) {
    const nameNode = node.childForFieldName("name");
    const name = nameNode?.text || "<anonymous>";
    
    // Check if async
    const isAsync = node.children.some((c) => c.type === "async");
    
    // Check if exported
    const isExported = node.parent?.type === "export_statement";
    
    // Extract parameters
    const parameters: ParameterInfo[] = [];
    const paramsNode = node.childForFieldName("parameters");
    if (paramsNode) {
      for (const param of paramsNode.children) {
        if (param.type === "identifier" || param.type === "required_parameter" || param.type === "optional_parameter") {
          parameters.push({
            name: param.childForFieldName("pattern")?.text || param.text,
            type: param.childForFieldName("type")?.text,
            isOptional: param.type === "optional_parameter",
          });
        }
      }
    }
    
    // Calculate cyclomatic complexity (simplified)
    const complexity = calculateComplexity(node);
    
    // Find function calls
    const calls = extractFunctionCalls(node);
    
    functions.push({
      name,
      parameters,
      isAsync,
      isExported,
      startLine: node.startPosition.row + 1,
      endLine: node.endPosition.row + 1,
      complexity,
      calls,
    });
  }
  
  return functions;
}

function extractClasses(root: SyntaxNode, language: SupportedLanguage): ClassInfo[] {
  const classes: ClassInfo[] = [];
  
  const classTypes = language === "python"
    ? ["class_definition"]
    : ["class_declaration"];
  
  const classNodes = querySyntaxTree({ rootNode: root } as Tree, classTypes);
  
  for (const node of classNodes) {
    const nameNode = node.childForFieldName("name");
    const name = nameNode?.text || "<anonymous>";
    
    // Check if exported
    const isExported = node.parent?.type === "export_statement";
    
    // Extract extends
    let extendsClass: string | undefined;
    const heritageNode = node.childForFieldName("heritage") || 
                         node.children.find((c) => c.type === "class_heritage");
    if (heritageNode) {
      const extendsNode = heritageNode.children.find((c) => c.type === "extends_clause");
      if (extendsNode) {
        const valueNode = extendsNode.childForFieldName("value");
        extendsClass = valueNode?.text;
      }
    }
    
    // Extract methods
    const methods: FunctionInfo[] = [];
    const bodyNode = node.childForFieldName("body");
    if (bodyNode) {
      const methodNodes = querySyntaxTree({ rootNode: bodyNode } as Tree, ["method_definition", "function_definition"]);
      for (const methodNode of methodNodes) {
        if (methodNode.parent === bodyNode || methodNode.parent?.parent === bodyNode) {
          const methodName = methodNode.childForFieldName("name")?.text || "<anonymous>";
          methods.push({
            name: methodName,
            parameters: [],
            isAsync: methodNode.children.some((c) => c.type === "async"),
            isExported: false,
            startLine: methodNode.startPosition.row + 1,
            endLine: methodNode.endPosition.row + 1,
            complexity: calculateComplexity(methodNode),
            calls: extractFunctionCalls(methodNode),
          });
        }
      }
    }
    
    classes.push({
      name,
      methods,
      properties: [],
      extends: extendsClass,
      implements: [],
      isExported,
      startLine: node.startPosition.row + 1,
      endLine: node.endPosition.row + 1,
    });
  }
  
  return classes;
}

function extractVariables(root: SyntaxNode, language: SupportedLanguage): VariableInfo[] {
  const variables: VariableInfo[] = [];
  
  if (language === "typescript" || language === "tsx" || language === "javascript") {
    const varNodes = querySyntaxTree({ rootNode: root } as Tree, ["lexical_declaration", "variable_declaration"]);
    
    for (const node of varNodes) {
      const isConst = node.children.some((c) => c.type === "const");
      const isExported = node.parent?.type === "export_statement";
      
      for (const child of node.children) {
        if (child.type === "variable_declarator") {
          const nameNode = child.childForFieldName("name");
          const typeNode = child.childForFieldName("type");
          
          variables.push({
            name: nameNode?.text || "",
            type: typeNode?.text,
            isConst,
            isExported,
            line: node.startPosition.row + 1,
          });
        }
      }
    }
  }
  
  return variables;
}

function calculateComplexity(node: SyntaxNode): number {
  let complexity = 1;
  
  const complexityNodes = [
    "if_statement",
    "else_clause",
    "for_statement",
    "for_in_statement",
    "while_statement",
    "switch_case",
    "catch_clause",
    "conditional_expression",
    "binary_expression", // for && and ||
  ];
  
  function traverse(n: SyntaxNode) {
    if (complexityNodes.includes(n.type)) {
      if (n.type === "binary_expression") {
        const operator = n.childForFieldName("operator");
        if (operator?.text === "&&" || operator?.text === "||") {
          complexity++;
        }
      } else {
        complexity++;
      }
    }
    for (const child of n.children) {
      traverse(child);
    }
  }
  
  traverse(node);
  return complexity;
}

function extractFunctionCalls(node: SyntaxNode): string[] {
  const calls: string[] = [];
  
  function traverse(n: SyntaxNode) {
    if (n.type === "call_expression") {
      const functionNode = n.childForFieldName("function");
      if (functionNode) {
        calls.push(functionNode.text);
      }
    }
    for (const child of n.children) {
      traverse(child);
    }
  }
  
  traverse(node);
  return [...new Set(calls)];
}
