export type PanelsType = {
  id?: number;
  user_id: string;
  name: string;
  initial_value: number;
  categories?: CategoriesType[];
  movements?: MovementsType[];
};

export type JurosType = {
  month: string;
  total: string;
};

export type CategoriesType = {
  name: string;
  color: string;
  id: number;
  panel_id: number;
  totalSpent?: number;
};

export type MovementsType = {
  id?: number;
  name: string;
  value: number;
  movement_type: string;
  date: string;
  category_id: number;
  painel_id?: number;
  categories?: {
    name: string;
  };
};

export type MovementsPaginaionType = {
  movements: MovementsType[];
  pagination: {
    totalPages: number;
    page: number;
  };
};

export type ModalType =
  | "filtros"
  | "newPanel"
  | "deleteCategory"
  | "transaction"
  | "editPanel"
  | null;

export type EditPanelType = {
  panel: string;
  value: string;
  id: number;
};

export type ExpensesByMonthType = {
  total: number;
  data: [
    {
      x: string;
      y: number;
      color: string;
    },
  ];
};

export type ListJuros = [
  {
    month: string;
    total: string;
  },
];

export type ExpensesGraphicsCategoryType = {
  id: number;
  x: string;
  y: number;
  color: string;
};

export type ExpensesGraphicsType = {
  categories: ExpensesGraphicsCategoryType[];
  total_expenses: number;
};

export type MovementsByCategoryType = {
  total: number;
  movements: {
    id: number;
    name: string;
    value: number | string;
    date: string;
  }[];
};

export type FeesByMonthType = {
  year: number;
  month: number;
  total: string;
};

export type TotalSalaryType = {
  total_salary: number;
};
