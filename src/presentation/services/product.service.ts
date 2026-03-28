import { ProducModel } from "../../data";
import { CreateProductDto, CustomError, PaginationDto,  } from "../../domain";



export class ProductService {

    // DI
    constructor() {}

    async createProduct( createProductDto: CreateProductDto ){

      const productExists = await ProducModel.findOne({ name: createProductDto.name });
      if ( productExists ) throw CustomError.badRequest('Category already exists');

      try {
        
        const product = new ProducModel(createProductDto)

        await product.save();

        return product;


      } catch (error) {
        throw CustomError.internalServer(`${ error }`)
      }

    }

    async getProducts( paginationDto: PaginationDto) {

      const { page, limit } = paginationDto;



     try {

       const [ total, products ] = await Promise.all([            
         ProducModel.countDocuments(),
         ProducModel.find()
          .skip( (page -1) * limit )
          .limit( limit )
          .populate('user')
          .populate('category')
       ] );


        return {
          page: page,
          limit: limit,
          total: total,
          next: `/api/products?pages=${ page + 1 }&limit=${ limit }`,
          prev: (page - 1 > 0) ? `/api/categories?page`: null,

          products: products,
         }
        
        
     } catch (error) {
        throw CustomError.internalServer('Internal Server Error');
     }


    }

}