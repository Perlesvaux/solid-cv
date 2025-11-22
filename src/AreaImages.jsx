import PropTypes from 'prop-types';
import {useState} from 'react'
import css from './AreaImages.module.css'
//import on from './assets/on.svg'
//import off from './assets/off.svg'
import img_on from './assets/img_on.svg'
import img_off from './assets/img_off.svg'
export default function AreaImages({getter, option}){
  //const [option.isImages, setoption.isImages] = useState(false)
  //const toggle = () => setoption.isImages(()=> !option.isImages)
  
  //const toggle = () => toggle({type:"switch", field:"isImages"})

    //<button onClick={toggle} className={css.toggle}> <img src={option.isImages? img_on : img_off} /> </button>
  return <>
    { option.isImages &&
      getter.education.map(({institution, title, url, image}, indx) => 
        image &&
          (<div key={indx} className={css.card}>
            <figure>
              <img src={image}/>
              {
                option.isEducationCaptions &&
                <figcaption>{
                  url
                  ? <a href={url}>{title} @ {institution}</a>
                  : <span>{title} @ {institution}</span>
                }</figcaption>
              }
            </figure> 
          </div>)
      )
    }
    { option.isImages &&
      getter.documents.map(({title, image}, indx) => 
        image &&
          (<div key={indx} className={css.card}>
            <figure>
              <img alt={title} src={image}/>

              {
                option.isDocumentCaptions &&
                  <figcaption>
                    <span>{title}</span>
                  </figcaption>
              }
            </figure> 
          </div>)
      )
    }
  </>
}

AreaImages.propTypes = {
  getter: PropTypes.object,
  option: PropTypes.object.isRequired,
};
