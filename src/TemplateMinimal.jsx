import PropTypes from 'prop-types';
import {useState} from 'react'
import {linkIcon} from './Lib.js'
import css from './TemplateMinimal.module.css'
//import css from './TemplateMinimal.module.css'

import email from './assets/email.svg'
import phone from './assets/phone.svg'

        //<div className={getter.photo? css.nameAndTitle : css.nameAndTitleNoPhoto}>
export default function TemplateMinimal({ getter, option, toggle }){

  //const  [option, setOption] = useState({isPhoto:true, isEnglish:true})

  const togglePhoto = () =>   toggle({type:"switch", field: "isPhoto"})
  const toggleEnglish = () => toggle({type:"switch", field: "isEnglish"})
  const toggleImages = () => toggle({type:"switch", field: "isImages"})

  const onelinerEducation = () => {
    //console.log(getter.education)
    const institutions = [...new Set(getter.education.map(item => item.institution))];
    console.log(institutions)

    let result = []
    for (let institution of institutions) {
      let entry = getter.education.filter((element) => {
        if (element.institution === institution){
          return element
        }
      })

      //console.log(entry)

      result.push({ institution:institution , entries: entry});
      console.log(result)
      

    }

    return result
  
  }

  const simplerEducation = onelinerEducation()

  return <section className={css.template}>

    <button className={css.switch} onClick={toggleEnglish} > {option.isEnglish ? "English" : "Español"} </button>
    <button className={css.switch} onClick={togglePhoto} > {option.isPhoto ? "Photo" : "No photo"} </button>
    <button className={css.switch} onClick={toggleImages} > {option.isImages ? "Images" : "No Images"} </button>

      <div className={`${css.header} ${option.isPhoto? css.withPhoto : css.withoutPhoto}`} >
        {option.isPhoto && <img className={css.photo} src={getter.photo}/>}

        <div className={css.myself}>
          <h1>{getter.name}</h1>
          {getter.title && <strong>{getter.title}</strong>}
        </div>

      </div>


    <h3>{option.isEnglish? "Contact":"Contacto"}</h3>
    <div className={css.minMapping}>
      <article> <p> <img src={phone} /> Phone: <a href={`tel:${getter.phone}`} target='_blank'>{getter.phone}</a> </p> </article>
    </div>

    <div className={css.minMapping}>
      <article> <p> <img src={email} /> E-mail: <a href={`mailto:${getter.email}`} target='_blank'>{getter.email}</a></p> </article>
    </div>

    { 
      getter.links.map(({site, url}, indx) => <div key={indx} className={css.minMapping}>
        <article><p> <img src={linkIcon(site)} /> {site}: <a href={url} target='_blank'>{url}</a></p> </article>
      </div>)
    }


    <h3>{option.isEnglish? "Professional Summary":"Acerca de mí"}</h3>
    <div >
      <article> {getter.profile}</article>
    </div>


    <h3>{option.isEnglish? "Technical Skills": "Habilidades"}</h3>
    { 
      getter.skills.map(({icon, skill}, indx) => <div key={indx} className={css.skills}>
        <article> <p><img src={icon} />{skill}</p> </article>
      </div>)
    }


    {getter.experience.length>0 && <h3>{option.isEnglish? "Professional Experience": "Experiencia"}</h3>}
    { 
      
      getter.experience.map(({when, where, what, desc}, indx) => <div key={indx} className={css.minMapping}>
        <article>
          <p><strong>{what}</strong> | <i>{where}</i> | {when}</p> 
        </article>
        <article>
          <p>• {desc}</p> 
        </article>
      </div>)
    }


    <h3>{option.isEnglish? "Education, Licenses and Certifications" : "Educación, Licencias y Certificaciones"}</h3>
    { 
      simplerEducation.map(({institution, entries}, indx) => <div key={indx} className={css.minMapping}>
        <article>
          <p> {institution}: {
            entries.map(({title, url}, indx)=> <span key={indx}>

              { url
                ? <a href={url} target='_blank'>{title}</a> 
                : <span className={css.diploma}>{title}</span>
              }

              {(indx===entries.length-1)? "." : ", "}
            </span> )
          }
          </p>
        </article>
      </div>)
    }





    { getter.references && getter.references.length>0 && <h3>{option.isEnglish? "References":"Referencias"}</h3>}
    <div  className={css.three}>
      { 
       getter.references &&  getter.references.map(({reference, contact}, indx) => 
          <article key={indx}>
            <p><strong>{reference}</strong></p> 
            <p>{contact}</p> 
          </article>
        )
      }
    </div>

    <div className={css.break}/>

  </section>

}



TemplateMinimal.propTypes ={
  getter: PropTypes.object.isRequired,
  option: PropTypes.object.isRequired,
  toggle: PropTypes.func.isRequired
}


