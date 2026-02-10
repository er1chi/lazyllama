export class Model {
  name!: string;
  description!: string;
  variants!: Variant[];
  hyperlink!: string;
  lastUpdated?: string;
}

export class Variant {
  name!: string;
  size?: string;
  context!: string;
}
