export class Model {
  name!: string;
  description!: string;
  variants!: Variant[];
  hyperlink!: string;
  lastUpdated?: Date;
}

export class Variant {
  name!: string;
  size?: string;
  context!: string;
}
